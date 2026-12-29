/**
 * Brand palette sampled directly from public/images/afritouch_logo_transparent.png:
 *   #008037 — primary green (fork, swoosh, "Caterers")
 *   #57a834 — leaf green (leaf highlight)
 *   #5d0505 — deep wine (knife, cloche, "Afritouch" wordmark)
 *
 * Keeping every colour token in one place stops the marketing pages, package
 * cards and admin console from drifting into mismatched greens or random hues.
 */
export const BRAND = {
    green: "#008037",
    greenDeep: "#00682c",
    leaf: "#57a834",
    wine: "#5d0505",
    wineSoft: "#7d1919",
    saffron: "#c5962e",
    saffronLight: "#e4b958",
    paprika: "#b44a2a",
    bronze: "#9c622e",
    silver: "#74827c",
    platinum: "#51615a",
    forest: "#0f2016",
    cream: "#faf6ee",
} as const;

export type PackageAccentKey =
    | "bronze"
    | "silver"
    | "gold"
    | "gold-plus"
    | "platinum"
    | "emerald"
    | "wine";

export const PACKAGE_ACCENTS: Record<
    PackageAccentKey,
    { label: string; hex: string; softBg: string }
> = {
    bronze: { label: "Bronze", hex: BRAND.bronze, softBg: "rgba(156, 98, 46, 0.10)" },
    silver: { label: "Silver", hex: BRAND.silver, softBg: "rgba(116, 130, 124, 0.12)" },
    gold: { label: "Gold", hex: BRAND.saffron, softBg: "rgba(197, 150, 46, 0.12)" },
    "gold-plus": { label: "Gold Plus", hex: "#a87b1e", softBg: "rgba(168, 123, 30, 0.12)" },
    platinum: { label: "Platinum", hex: BRAND.platinum, softBg: "rgba(81, 97, 90, 0.12)" },
    emerald: { label: "Brand Green", hex: BRAND.green, softBg: "rgba(0, 128, 55, 0.10)" },
    wine: { label: "Signature Wine", hex: BRAND.wine, softBg: "rgba(93, 5, 5, 0.10)" },
};

/** Legacy Tailwind border classes previously stored in the packages table. */
const LEGACY_COLOR_MAP: Record<string, PackageAccentKey> = {
    "border-amber-700/50": "bronze",
    "border-slate-400": "silver",
    "border-yellow-500": "gold",
    "border-yellow-600": "gold-plus",
    "border-slate-300": "platinum",
    "border-emerald-500": "emerald",
    "border-rose-500": "wine",
};

/** Resolve a stored package `color` value to its normalized accent key. */
export function resolvePackageAccentKey(color?: string | null): PackageAccentKey {
    if (!color) return "silver";
    if (color in PACKAGE_ACCENTS) {
        return color as PackageAccentKey;
    }
    return LEGACY_COLOR_MAP[color.trim()] ?? "silver";
}

/** Resolve a stored package `color` value to a hex accent from the brand palette. */
export function packageAccent(color?: string | null): string {
    return PACKAGE_ACCENTS[resolvePackageAccentKey(color)].hex;
}

/** Resolve a stored package `color` value to a soft translucent tint background. */
export function packageAccentSoft(color?: string | null): string {
    return PACKAGE_ACCENTS[resolvePackageAccentKey(color)].softBg;
}
