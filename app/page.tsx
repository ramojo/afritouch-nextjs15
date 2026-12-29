import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import {
  ChefHat,
  Calendar,
  Users,
  Star,
  ArrowRight,
  ShieldCheck,
  UtensilsCrossed,
  Mail,
  Phone,
} from "lucide-react";
import { Reveal } from "@/components/gallery/reveal";

const heroImages = [
  "/images/gallery/gallery_53.jpg",
  "/images/gallery/gallery_24.jpg",
  "/images/gallery/gallery_67.jpg",
  "/images/gallery/gallery_05.jpg",
  "/images/gallery/gallery_79.jpg",
  "/images/gallery/gallery_66.jpg",
  "/images/hero_image_afritouch_2.jpg",
  "/images/gallery/gallery_15.jpg",
];

const proofs = [
  { value: "2006", label: "Serving Nairobi" },
  { value: "1M+", label: "Meals crafted" },
  { value: "100–3,000+", label: "Guest capacity" },
  { value: "Certified", label: "Food safety & hygiene" },
];

const signatureDishes = [
  {
    src: "/images/gallery/gallery_24.jpg",
    alt: "Slow-braised chicken in a rich, spiced sauce",
    label: "Signature Spiced Chicken",
    span: "col-span-2 row-span-2",
    sizes: "(min-width: 768px) 50vw, 100vw",
  },
  {
    src: "/images/gallery/gallery_15.jpg",
    alt: "Fresh, seasonal fruit platter",
    label: "Seasonal Fruit Platters",
    span: "",
    sizes: "(min-width: 768px) 25vw, 50vw",
  },
  {
    src: "/images/gallery/gallery_11.jpg",
    alt: "Golden, freshly fried samosas",
    label: "Hand-Folded Samosas",
    span: "",
    sizes: "(min-width: 768px) 25vw, 50vw",
  },
  {
    src: "/images/gallery/gallery_66.jpg",
    alt: "Hearty slow-roasted meats for events",
    label: "Slow-Roasted Banquets",
    span: "col-span-2",
    sizes: "(min-width: 768px) 50vw, 100vw",
  },
];

const HomePage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center text-center text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={heroImages[0]}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
            loading="eager"
          />
          {heroImages.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              sizes="100vw"
              loading="eager"
              className="hero-slide object-cover"
              style={{ animationDelay: `${i * 5}s` }}
            />
          ))}
        </div>
        {/* Forest-tinted scrim echoing the logo green while keeping food photography vivid */}
        <div className="absolute inset-0 bg-gradient-to-b from-forest/75 via-forest/55 to-forest/85 z-[1]" />

        <div className="relative z-10 container px-4 md:px-6 space-y-8 animate-in fade-in duration-700 flex flex-col items-center text-center pt-16">
          <div className="space-y-6 flex flex-col items-center">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-forest/45 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-cream backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-leaf" />
              Nairobi · Corporate &amp; Event Catering
            </div>
            <h1 className="max-w-4xl text-5xl font-semibold font-serif tracking-[-0.025em] leading-[1.06] text-cream md:text-7xl">
              Food that makes the{" "}
              <span className="italic font-normal text-saffron-light">occasion</span>.
            </h1>
            <p className="mx-auto max-w-xl text-base md:text-xl text-cream/85 font-light leading-relaxed">
              From executive boardroom lunches to lavish weddings, we bring
              authentic African flavours, vibrant presentation and warm hospitality
              to every table.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link href="/packages">
              <Button size="lg" className="rounded-full bg-brand-green px-8 py-6 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-brand-green-deep">
                Explore Packages <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/custom-menu">
              <Button size="lg" variant="outline" className="rounded-full border-cream/40 bg-forest/35 px-8 py-6 text-sm font-semibold text-cream backdrop-blur-md hover:bg-cream/15 hover:text-white">
                Build a Custom Menu
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Credibility & Culinary Strip */}
      <section className="border-b bg-forest text-cream">
        <div className="container mx-auto px-4 md:px-6">
          <dl className="grid grid-cols-2 divide-y divide-white/10 md:grid-cols-4 md:divide-x md:divide-y-0">
            {proofs.map((item) => (
              <div key={item.label} className="px-4 py-6 text-center md:py-7">
                <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-cream/60">
                  {item.label}
                </dt>
                <dd className="mt-1 font-serif text-2xl font-semibold text-saffron-light tabular-nums md:text-3xl">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* About / Our Craft Section */}
      <section className="py-24 bg-background">
        <div className="container px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-2 items-center max-w-6xl mx-auto">
            <Reveal className="space-y-5 text-left">
              <p className="eyebrow">Our craft</p>
              <h2 className="text-3xl md:text-5xl font-semibold font-serif tracking-tight text-foreground leading-[1.1]">
                Where fresh <span className="italic font-normal text-wine dark:text-saffron-light">flavours</span> meet flawless service.
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                At Afritouch, we pair time-honoured African recipes and vibrant
                seasonal produce with modern culinary finesse. Every buffet,
                plated course and coffee break is crafted to delight guests and
                run right on schedule.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-sm">
                  <Star className="h-3.5 w-3.5 fill-saffron text-saffron" /> Fresh Daily Ingredients
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-sm">
                  <ChefHat className="h-3.5 w-3.5 text-brand-green" /> Experienced Chefs
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-sm">
                  <ShieldCheck className="h-3.5 w-3.5 text-wine" /> Certified Food Safety
                </span>
              </div>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-green hover:underline"
                >
                  Read our story <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={120} className="relative mx-auto w-full max-w-lg">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-xl ring-1 ring-border">
                <Image
                  src="/images/hero_image_afritouch_2.jpg"
                  alt="Afritouch Chef presenting freshly prepared dishes"
                  fill
                  sizes="(min-width: 1024px) 32rem, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -left-5 rounded-xl border border-border/80 bg-card px-4 py-3 shadow-elevated">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-wine/10 text-wine">
                  <UtensilsCrossed className="h-5 w-5" />
                </span>
                <div className="leading-tight">
                  <p className="font-serif text-sm font-semibold text-foreground">Tailored Menus</p>
                  <p className="text-xs text-muted-foreground">Swahili, African &amp; Continental</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Services Offered */}
      <section className="py-24 bg-muted/45 border-y">
        <div className="container px-4 md:px-6 max-w-6xl mx-auto">
          <Reveal className="space-y-3 mb-12 max-w-2xl">
            <p className="eyebrow">What we do</p>
            <h2 className="text-3xl md:text-5xl font-semibold font-serif tracking-tight">
              Catering for every occasion
            </h2>
            <p className="text-lg text-muted-foreground">
              Restaurant-quality dishes and disciplined hospitality, brought straight to your venue.
            </p>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Users,
                accent: "bg-wine/10 text-wine",
                title: "Weddings & Celebrations",
                desc: "Abundant buffet spreads, live stations and gracious service for 100 to 3,000+ guests.",
              },
              {
                icon: Calendar,
                accent: "bg-brand-green/10 text-brand-green",
                title: "Corporate & Institutional",
                desc: "Punctual staff lunches, executive dining, AGMs and cafeteria management built for consistency.",
              },
              {
                icon: ChefHat,
                accent: "bg-saffron/15 text-wine",
                title: "Private Parties",
                desc: "Custom sharing menus designed around your family favourites, dietary needs and theme.",
              },
            ].map(({ icon: Icon, accent, title, desc }, i) => (
              <Reveal key={title} delay={i * 120}>
                <Card className="surface h-full p-7 transition-all hover:-translate-y-0.5 hover:shadow-elevated">
                  <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="font-serif text-xl text-foreground">{title}</CardTitle>
                  <CardDescription className="mt-2 text-sm leading-relaxed">{desc}</CardDescription>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="py-24 bg-background">
        <div className="container px-4 md:px-6 max-w-6xl mx-auto">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="eyebrow">From our kitchen</p>
              <h2 className="text-3xl md:text-5xl font-semibold font-serif tracking-tight">
                A taste of our <span className="italic font-normal text-wine dark:text-saffron-light">spread</span>
              </h2>
            </div>
            <Link href="/gallery" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-green hover:underline">
              View full gallery <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal className="grid grid-cols-2 md:grid-cols-4 gap-3.5 auto-rows-[200px]">
            {signatureDishes.map((dish) => (
              <Link
                key={dish.src}
                href="/gallery"
                className={`group relative overflow-hidden rounded-2xl ring-1 ring-border/70 ${dish.span}`}
              >
                <Image
                  src={dish.src}
                  alt={dish.alt}
                  fill
                  sizes={dish.sizes}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest/80 via-forest/15 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
                <span className="absolute bottom-3.5 left-4 font-serif text-base font-medium text-cream drop-shadow">
                  {dish.label}
                </span>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-forest text-white">
        <div className="container px-4 md:px-6">
          <div className="surface-elevated grid lg:grid-cols-5 overflow-hidden !border-white/10 !bg-card !text-card-foreground max-w-6xl mx-auto">
            <div className="bg-forest p-8 md:p-12 text-white lg:col-span-3 flex flex-col justify-between gap-8 border-r border-white/10">
              <div className="space-y-4">
                <p className="eyebrow-light">Let&apos;s plan your menu</p>
                <h2 className="text-3xl md:text-4xl font-semibold font-serif tracking-tight text-cream">
                  Tell us about your event.
                </h2>
                <p className="max-w-md text-sm leading-relaxed text-cream/75">
                  Browse our curated packages or build a custom menu, then send a
                  quote request. Our team will respond with a tailored plan and
                  transparent pricing.
                </p>
              </div>
              <div className="space-y-3 text-sm">
                <a href="mailto:info@afritouchcaterers.co.ke" className="flex items-center gap-3 text-cream/90 hover:text-saffron-light transition-colors">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                    <Mail className="h-4 w-4 text-brand-leaf" />
                  </span>
                  info@afritouchcaterers.co.ke
                </a>
                <a href="tel:+254753325124" className="flex items-center gap-3 text-cream/90 hover:text-saffron-light transition-colors">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                    <Phone className="h-4 w-4 text-brand-leaf" />
                  </span>
                  +254 753 325 124 / +254 732 664 205
                </a>
              </div>
            </div>
            <div className="p-8 md:p-12 lg:col-span-2 flex flex-col justify-center gap-4 bg-card">
              <h3 className="font-serif text-2xl font-semibold text-foreground">
                Start with a package
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every menu can be adapted to your guest count, dietary requests
                and venue setup.
              </p>
              <Link href="/packages">
                <Button className="w-full rounded-full bg-brand-green px-5 py-3 text-sm font-semibold text-white hover:bg-brand-green-deep">
                  Explore Packages <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/custom-menu">
                <Button variant="outline" className="w-full rounded-full border-border px-5 py-3 text-sm font-semibold hover:bg-accent hover:text-accent-foreground">
                  Build a Custom Menu
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-background py-8 text-center text-xs text-muted-foreground">
        <div className="brand-rule mx-auto mb-6 max-w-xs opacity-60" aria-hidden="true" />
        <p>&copy; {new Date().getFullYear()} Afritouch Caterers. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default HomePage;
