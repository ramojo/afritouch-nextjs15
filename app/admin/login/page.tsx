import { SignIn } from "@clerk/nextjs";
import { ShieldCheck } from "lucide-react";
import { isClerk } from "@/lib/config";
import LocalLoginForm from "./LocalLoginForm";

function BrandPanel() {
    return (
        <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-forest p-12 text-white lg:flex">
            <div
                aria-hidden
                className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-white/10"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -bottom-32 -left-20 h-[28rem] w-[28rem] rounded-full border border-white/8"
            />
            <div className="relative flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xs font-bold text-[#0e1d1c]">
                    AT
                </span>
                <span className="flex flex-col leading-none">
                    <span className="text-sm font-semibold">Afritouch Caterers</span>
                    <span className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/45">
                        Admin Console
                    </span>
                </span>
            </div>
            <div className="relative max-w-md space-y-5">
                <p className="eyebrow !text-[#e8a870]">Operations & pricing</p>
                <h2 className="text-4xl font-semibold leading-[1.15] tracking-tight">
                    Every quote and every price change, accounted for.
                </h2>
                <p className="text-sm leading-relaxed text-white/60">
                    Manage packages, menu costing and customer inquiries in one
                    place. Role-based access and a complete audit trail keep your
                    pricing safe.
                </p>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-white/70">
                    <ShieldCheck className="h-4 w-4 text-[#e8a870]" />
                    Sign-ins and changes are logged to the audit trail.
                </div>
            </div>
            <p className="relative text-xs text-white/35">
                © {new Date().getFullYear()} Afritouch Caterers
            </p>
        </aside>
    );
}

export default function LoginPage() {
    if (isClerk()) {
        return (
            <div className="flex min-h-screen">
                <BrandPanel />
                <div className="flex flex-1 items-center justify-center px-4 py-12">
                    <SignIn
                        routing="hash"
                        fallbackRedirectUrl="/admin"
                        signUpUrl={
                            process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL ||
                            "/admin/sign-up"
                        }
                    />
                </div>
            </div>
        );
    }
    return <LocalLoginForm brandPanel={<BrandPanel />} />;
}
