import * as React from "react";
import { Link } from "@tanstack/react-router";
import { Sprout } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Shared split-screen shell for the auth pages. A branded panel (left on
 * desktop) plus a centered form card. Keeps login and signup visually
 * consistent and responsive across breakpoints.
 */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="min-h-svh w-full grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden p-10 xl:p-14 bg-[#070b09] text-zinc-100">
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-[0.035] bg-repeat"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />
        <div
          aria-hidden
          className="absolute -top-[20%] -left-[15%] w-[50vw] h-[50vw] rounded-full bg-emerald-600/10 blur-[130px]"
        />
        <div
          aria-hidden
          className="absolute bottom-[5%] right-[0%] w-[40vw] h-[40vw] rounded-full bg-cyan-600/10 blur-[140px]"
        />

        <Link to="/" className="relative flex items-center gap-2.5 group w-fit">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-black shadow-[0_0_20px_rgba(52,211,153,0.4)]">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="font-semibold text-lg tracking-tight bg-gradient-to-r from-emerald-300 via-white to-cyan-200 bg-clip-text text-transparent">
            AgriSense<span className="text-emerald-400 font-mono text-sm ml-1">.ai</span>
          </span>
        </Link>

        <div className="relative mt-16 max-w-md">
          <h2 className="text-2xl xl:text-3xl font-bold tracking-tight text-white">
            Detect. Diagnose. Grow Resilient.
          </h2>
          <p className="mt-4 text-sm text-zinc-300 leading-relaxed">
            An AI assistant that reads your crops — detecting spectral color shifts and early
            pathogen stress — and returns authoritative agronomic guidance in real time.
          </p>
          <div className="mt-8 flex flex-wrap gap-2 font-mono text-[11px] text-emerald-300/90">
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              Spectral Color Diagnosis
            </span>
            <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20">
              RAG Agronomy
            </span>
            <span className="px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20">
              Field-Ready
            </span>
          </div>
        </div>

        <div className="relative mt-8 font-mono text-[11px] text-zinc-500">
          © {new Date().getFullYear()} AgriSense AI
        </div>
      </div>

      {/* Form panel */}
      <div className="relative flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-black">
              <Sprout className="w-4 h-4" />
            </div>
            <span className="font-semibold text-base text-foreground">AgriSense.ai</span>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          </div>

          {children}

          {footer && <div className="mt-6 text-sm">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

export function AuthFooterLink({
  prompt,
  to,
  label,
}: {
  prompt: string;
  to: string;
  label: string;
}) {
  return (
    <p className="text-center text-sm text-muted-foreground">
      {prompt}{" "}
      <Link to={to} className="font-medium text-primary underline-offset-4 hover:underline">
        {label}
      </Link>
    </p>
  );
}
