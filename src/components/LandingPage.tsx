import React, { useState, useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import {
  Sprout,
  Scan,
  Sparkles,
  ArrowRight,
  UploadCloud,
  Layers,
  Cpu,
  CheckCircle2,
  CloudSun,
  Palette,
  Terminal,
  ShieldCheck,
  ChevronRight,
  Leaf,
  Droplet,
  Sun,
  Wind,
} from "lucide-react";

// --- Partners Data for Logo Cloud ---
const PARTNERS = [
  { name: "AgriTech Global", icon: Sprout },
  { name: "Verdant Bio-Labs", icon: Leaf },
  { name: "TerraSensor Systems", icon: Droplet },
  { name: "PhytoSpectral AI", icon: Scan },
  { name: "Solaris Agro", icon: Sun },
  { name: "BioGen RAG Labs", icon: Cpu },
];

// --- Count-up animation helper ---
function CountUpNumber({ target, decimal = 1 }: { target: number; decimal?: number }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1800;
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = target / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setVal(target);
        clearInterval(timer);
      } else {
        setVal(Number(start.toFixed(decimal)));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [target, decimal]);

  return <span>{val.toFixed(decimal)}</span>;
}

// --- Typing text simulation for RAG Feature ---
function TypingRAGQuery() {
  const words = [
    "Analyzing leaf chlorophyll spectral shifts...",
    "Identified rust pustules on lower abaxial tissue.",
    "Cross-referencing 14,000 peer-reviewed agro-papers...",
    "Diagnosis: Puccinia polysora (Southern Corn Rust) at 99.4% confidence.",
  ];
  const [index, setIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentWord = words[index] ?? words[0]!;
    const speed = isDeleting ? 25 : 45;

    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (displayText.length < currentWord.length) {
          setDisplayText(currentWord.slice(0, displayText.length + 1));
        } else {
          setTimeout(() => setIsDeleting(true), 1500);
        }
      } else {
        if (displayText.length > 0) {
          setDisplayText(currentWord.slice(0, displayText.length - 1));
        } else {
          setIsDeleting(false);
          setIndex((prev) => (prev + 1) % words.length);
        }
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, index]);

  return (
    <div className="font-mono text-xs text-emerald-300/90 leading-relaxed min-h-[52px]">
      <span className="text-emerald-500 mr-2">rag://rag-engine &gt;</span>
      {displayText}
      <span className="inline-block w-1.5 h-3.5 ml-1 bg-emerald-400 animate-pulse align-middle" />
    </div>
  );
}

export function LandingPage() {
  // 1. Resizable Navbar scroll detection
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    return scrollY.on("change", (latest) => {
      setIsScrolled(latest > 40);
    });
  }, [scrollY]);

  // Interactive Hero Leaf Inspection State
  const [isHoveringLeaf, setIsHoveringLeaf] = useState(false);
  const [promptText, setPromptText] = useState("");
  const [isPromptLoading, setIsPromptLoading] = useState(false);
  const [promptFeedback, setPromptFeedback] = useState<string | null>(null);

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptText.trim() || isPromptLoading) return;
    setIsPromptLoading(true);
    setPromptFeedback(null);

    setTimeout(() => {
      setIsPromptLoading(false);
      setPromptFeedback("Analysis attached to leaf session. Redirecting to Chat...");
      setTimeout(() => {
        window.location.href = `/chat?prompt=${encodeURIComponent(promptText)}`;
      }, 1000);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 selection:bg-emerald-500 selection:text-black overflow-x-hidden font-sans relative">
      {/* Background Subtle Organic Grid + Noise */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.035] z-50 bg-repeat"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Dynamic Aurora Glow Backdrops */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[25%] -left-[10%] w-[60vw] h-[60vw] rounded-full bg-emerald-600/10 blur-[130px] animate-pulse" />
        <div className="absolute top-[35%] -right-[15%] w-[55vw] h-[55vw] rounded-full bg-cyan-600/10 blur-[140px]" />
        <div className="absolute bottom-[5%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-lime-500/5 blur-[120px]" />
      </div>
      {/* ========================================================= */}
      {/* 1. NAVBAR (Responsive, Shrinks on scroll, Mobile drawer)  */}
      {/* ========================================================= */}
      <header className="fixed top-0 inset-x-0 z-50 flex justify-center px-3 sm:px-6 transition-all duration-300 pt-3">
        <motion.nav
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className={`flex items-center justify-between transition-all duration-300 w-full max-w-6xl rounded-full border border-emerald-500/20 backdrop-blur-xl ${
            isScrolled
              ? "py-2.5 px-4 sm:px-6 bg-[#0a110d]/90 shadow-[0_8px_32px_rgba(0,0,0,0.6)] border-emerald-500/35 scale-[0.99]"
              : "py-3.5 px-5 sm:px-8 bg-[#0a110d]/60"
          }`}
        >
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-black shadow-[0_0_20px_rgba(52,211,153,0.4)] transition-transform duration-300 group-hover:scale-105">
              <Sprout className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:rotate-6" />
            </div>
            <span className="font-semibold text-base sm:text-lg tracking-tight bg-gradient-to-r from-emerald-300 via-white to-cyan-200 bg-clip-text text-transparent whitespace-nowrap">
              AgriSense
              <span className="text-emerald-400 font-mono text-xs sm:text-sm ml-1">.ai</span>
            </span>
          </Link>

          {/* Desktop Nav Links (Responsive spacing & shrink protection) */}
          <div className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-300 shrink-0">
            <a
              href="#features"
              className="hover:text-emerald-400 transition-colors whitespace-nowrap"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-emerald-400 transition-colors whitespace-nowrap"
            >
              How It Works
            </a>
            <Link
              to="/diagnose"
              className="hover:text-emerald-400 transition-colors whitespace-nowrap"
            >
              Instant Diagnosis
            </Link>
            <Link to="/chat" className="hover:text-emerald-400 transition-colors whitespace-nowrap">
              RAG Chatbot
            </Link>
          </div>

          {/* Medium screen compact links */}
          <div className="hidden md:flex lg:hidden items-center gap-4 text-xs font-medium text-zinc-300 shrink-0">
            <a
              href="#features"
              className="hover:text-emerald-400 transition-colors whitespace-nowrap"
            >
              Features
            </a>
            <Link
              to="/diagnose"
              className="hover:text-emerald-400 transition-colors whitespace-nowrap"
            >
              Diagnosis
            </Link>
            <Link to="/chat" className="hover:text-emerald-400 transition-colors whitespace-nowrap">
              Chatbot
            </Link>
          </div>

          {/* Right Action: Launch App Shimmer Button */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 sm:px-5 py-1.5 sm:py-2 text-xs font-semibold text-emerald-300 hover:text-white border border-emerald-500/30 hover:border-emerald-400/60 bg-emerald-500/5 transition-colors whitespace-nowrap"
            >
              Sign in
            </Link>
            <Link
              to="/chat"
              className="relative group overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-black"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-cyan-400 to-emerald-500 animate-[spin_4s_linear_infinite]" />
              <span className="relative inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full bg-[#0b140f] text-xs font-semibold text-emerald-300 transition-all duration-300 group-hover:bg-opacity-80 group-hover:text-white whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform shrink-0" />
                <span>Launch App</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </span>
            </Link>
          </div>
        </motion.nav>
      </header>

      {/* ========================================================= */}
      {/* 2. HERO SECTION                                           */}
      {/* ========================================================= */}
      <section className="relative z-10 min-h-screen pt-32 pb-20 flex flex-col justify-center items-center px-4 max-w-6xl mx-auto text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-mono uppercase tracking-wider mb-6 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          Spectral Color Diagnosis &bull; RAG LLM
        </motion.div>

        {/* Animated Gradient Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] max-w-4xl"
        >
          <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-teal-200 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(52,211,153,0.3)]">
            Detect. Diagnose.
          </span>
          <br />
          <span className="text-white">Grow Resilient.</span>
        </motion.h1>

        {/* Subtitle with blur-fade */}
        <motion.p
          initial={{ opacity: 0, filter: "blur(8px)", y: 15 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-6 text-base sm:text-lg md:text-xl text-zinc-300/80 max-w-2xl font-normal leading-relaxed"
        >
          An AI chatbot that reads your crops — detects hex colors, spots early pathogen stress, and
          returns authoritative agronomic guidance in real time.
        </motion.p>

        {/* Central Interactive Leaf Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="mt-12 w-full max-w-3xl"
        >
          <div
            onMouseEnter={() => setIsHoveringLeaf(true)}
            onMouseLeave={() => setIsHoveringLeaf(false)}
            className="group relative rounded-3xl overflow-hidden border border-emerald-500/30 bg-[#0d1611]/90 shadow-[0_20px_60px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-500 hover:border-emerald-400/60"
          >
            {/* Top Bar inside card */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-emerald-500/15 bg-black/40 text-xs font-mono text-zinc-400">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                <span className="ml-2 text-zinc-300">SAMPLE_LEAF_SPECTRAL_CANVAS.raw</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400">
                <Scan className="w-3.5 h-3.5 animate-pulse" />
                <span>Hover Leaf to Inspect</span>
              </div>
            </div>

            {/* Leaf Image Canvas */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-b from-[#0a150e] to-[#040806] flex items-center justify-center">
              {/* Synthetic Detailed Leaf SVG Illustration for guaranteed high-res display */}
              <svg
                viewBox="0 0 800 450"
                className="w-full h-full object-cover select-none transition-transform duration-700 group-hover:scale-105"
              >
                <defs>
                  <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1b4d2e" />
                    <stop offset="50%" stopColor="#2e7d47" />
                    <stop offset="100%" stopColor="#0f2b1a" />
                  </linearGradient>
                  <radialGradient id="rustSpot" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#8B4513" stopOpacity="0.95" />
                    <stop offset="60%" stopColor="#c86d26" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#1f4e2f" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Leaf Shape */}
                <path
                  d="M150,225 C250,80 550,70 650,225 C550,380 250,370 150,225 Z"
                  fill="url(#leafGrad)"
                  stroke="#34d399"
                  strokeWidth="2"
                  strokeOpacity="0.3"
                />

                {/* Central Leaf Vein */}
                <path
                  d="M150,225 Q400,225 650,225"
                  stroke="#5eead4"
                  strokeWidth="3"
                  strokeOpacity="0.5"
                  fill="none"
                />
                {/* Secondary Veins */}
                <path
                  d="M250,225 Q320,160 380,140"
                  stroke="#34d399"
                  strokeWidth="1.5"
                  strokeOpacity="0.4"
                  fill="none"
                />
                <path
                  d="M250,225 Q320,290 380,310"
                  stroke="#34d399"
                  strokeWidth="1.5"
                  strokeOpacity="0.4"
                  fill="none"
                />
                <path
                  d="M380,225 Q460,150 520,135"
                  stroke="#34d399"
                  strokeWidth="1.5"
                  strokeOpacity="0.4"
                  fill="none"
                />
                <path
                  d="M380,225 Q460,300 520,315"
                  stroke="#34d399"
                  strokeWidth="1.5"
                  strokeOpacity="0.4"
                  fill="none"
                />

                {/* Pathogen Spot (Diseased spot targeted) */}
                <circle cx="480" cy="180" r="38" fill="url(#rustSpot)" />
                <circle cx="455" cy="195" r="16" fill="url(#rustSpot)" />
              </svg>

              {/* Glowing Bounding Box on Hover */}
              <div
                className={`absolute transition-all duration-500 pointer-events-none ${
                  isHoveringLeaf ? "opacity-100 scale-100" : "opacity-40 scale-95"
                }`}
                style={{ top: "30%", left: "55%", width: "130px", height: "100px" }}
              >
                {/* Neon Bounding Outline */}
                <div className="w-full h-full border-2 border-dashed border-emerald-400 bg-emerald-400/10 rounded-lg shadow-[0_0_25px_rgba(52,211,153,0.5)] relative">
                  {/* Tooltip Label */}
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/90 border border-emerald-400/60 px-3 py-1 rounded-md text-[11px] font-mono text-emerald-300 shadow-xl flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8B4513] border border-white/50" />
                    Color Detected: <strong className="text-white">#8B4513 (Rust)</strong>
                  </div>
                  {/* Reticle corners */}
                  <span className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-cyan-400" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-cyan-400" />
                  <span className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-cyan-400" />
                  <span className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-cyan-400" />
                </div>
              </div>

              {/* HUD Sensor Readout Overlay */}
              <div className="absolute bottom-4 left-4 bg-[#0a130e]/85 border border-emerald-500/20 px-3 py-1.5 rounded-xl font-mono text-[10px] text-zinc-300 flex items-center gap-3">
                <span className="text-emerald-400 font-bold">SPECTRUM: 680nm</span>
                <span className="text-zinc-500">|</span>
                <span>CHLOROPHYLL: 42.1 SPAD</span>
                <span className="text-zinc-500">|</span>
                <span className="text-amber-400 font-semibold">STRESS: ELEVATED</span>
              </div>
            </div>

            {/* Floating Prompt Bar */}
            <div className="p-4 sm:p-5 bg-gradient-to-t from-[#060c08] to-[#0a140e] border-t border-emerald-500/15">
              <form onSubmit={handlePromptSubmit} className="relative flex items-center">
                <input
                  type="text"
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="Ask about this leaf… (e.g., 'What treatment halts this rust spot?')"
                  className="w-full bg-[#040805] text-zinc-100 placeholder-zinc-500 text-sm rounded-2xl pl-4 pr-32 py-3.5 border border-emerald-500/25 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 transition-all"
                />
                <button
                  type="submit"
                  disabled={isPromptLoading}
                  className="absolute right-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-500 to-teal-400 text-black shadow-md hover:brightness-110 active:scale-95 transition-all flex items-center gap-1.5"
                >
                  {isPromptLoading ? (
                    <>
                      <span className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <span>Ask AI</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              {promptFeedback && (
                <div className="mt-2 text-xs text-emerald-400 font-mono text-left pl-2">
                  {promptFeedback}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ========================================================= */}
      {/* 3. LOGO CLOUD (Smooth marquee)                            */}
      {/* ========================================================= */}
      <section className="relative z-10 py-12 border-y border-emerald-500/10 bg-[#060c08]/60 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 mb-4 text-center">
          <p className="text-xs uppercase font-mono tracking-widest text-zinc-300">
            Trusted by Agronomists, Bio-Labs & Precision Ag Producers Worldwide
          </p>
        </div>

        {/* Marquee Wrapper */}
        <div className="flex w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]">
          <div className="flex gap-14 py-3 animate-[marquee_28s_linear_infinite] shrink-0 items-center">
            {[...PARTNERS, ...PARTNERS, ...PARTNERS].map((partner, i) => {
              const Icon = partner.icon;
              return (
                <div
                  key={i}
                  className="flex items-center gap-2.5 text-zinc-300 hover:text-emerald-300 transition-colors whitespace-nowrap cursor-default group"
                >
                  <Icon className="w-5 h-5 text-emerald-500/60 group-hover:text-emerald-400 transition-colors" />
                  <span className="font-semibold text-sm tracking-tight">{partner.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. FEATURES (Bento Grid)                                  */}
      {/* ========================================================= */}
      <section id="features" className="relative z-10 py-28 px-4 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-xs uppercase tracking-wider mb-3">
            <Cpu className="w-3.5 h-3.5" />
            Bio-Tech Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Precision Intelligence for Every Acre
          </h2>
          <p className="text-zinc-300 mt-4 text-sm sm:text-base">
            Seamlessly integrating computer vision color detection with retrieved agronomic corpus
            data.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: 99.8% Detection Accuracy */}
          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-3xl p-7 bg-[#0c150f] border border-emerald-500/20 hover:border-emerald-400/50 shadow-lg relative overflow-hidden group flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all" />
            <div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">Detection Accuracy</h3>
              <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                Calibrated across 150,000+ phytopathology images validated by field agronomists.
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-emerald-500/10">
              <div className="text-5xl font-mono font-black text-emerald-400">
                <CountUpNumber target={99.8} decimal={1} />%
              </div>
              <span className="text-[11px] font-mono text-zinc-300 uppercase tracking-wider">
                Benchmarked precision rate
              </span>
            </div>
          </motion.div>

          {/* Card 2: Live Color Analysis with Swatch Loader */}
          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-3xl p-7 bg-[#0c150f] border border-emerald-500/20 hover:border-cyan-400/50 shadow-lg relative overflow-hidden group flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-36 h-36 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition-all" />
            <div>
              <div className="w-11 h-11 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-6">
                <Palette className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">Live Color Extraction</h3>
              <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                Breaks leaf discolouration into exact hex codes, isolating necrosis from nutrient
                deficiency.
              </p>
            </div>

            {/* Animated Swatches */}
            <div className="mt-8 pt-4 border-t border-cyan-500/10">
              <div className="grid grid-cols-4 gap-2">
                {[
                  { hex: "#2E7D47", label: "Healthy" },
                  { hex: "#8B4513", label: "Rust" },
                  { hex: "#DAA520", label: "Nitrogen" },
                  { hex: "#4A154B", label: "Phosphorus" },
                ].map((swatch, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-black/40 border border-emerald-500/15"
                  >
                    <span
                      className="w-5 h-5 rounded-full shadow-inner animate-pulse"
                      style={{ backgroundColor: swatch.hex, animationDelay: `${idx * 200}ms` }}
                    />
                    <span className="font-mono text-[9px] text-zinc-300 font-bold">
                      {swatch.hex}
                    </span>
                  </div>
                ))}
              </div>
              <div className="text-[11px] font-mono text-cyan-400/80 mt-3 text-center">
                Sub-pixel chromatic histogram extraction
              </div>
            </div>
          </motion.div>

          {/* Card 3: Environmental Context with Marquee */}
          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-3xl p-7 bg-[#0c150f] border border-emerald-500/20 hover:border-lime-400/50 shadow-lg relative overflow-hidden group flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-36 h-36 bg-lime-500/10 rounded-full blur-2xl group-hover:bg-lime-500/20 transition-all" />
            <div>
              <div className="w-11 h-11 rounded-2xl bg-lime-500/10 border border-lime-500/30 flex items-center justify-center text-lime-400 mb-6">
                <CloudSun className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">Environmental Context</h3>
              <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                Combines ambient humidity, UV index, and soil moisture to eliminate false positives.
              </p>
            </div>

            {/* Weather Marquee */}
            <div className="mt-8 pt-4 border-t border-lime-500/10 overflow-hidden">
              <div className="flex gap-3 animate-[marquee_12s_linear_infinite] whitespace-nowrap">
                <span className="inline-flex items-center gap-1 text-xs font-mono bg-black/50 border border-emerald-500/20 px-2.5 py-1 rounded-lg text-emerald-300">
                  <Droplet className="w-3.5 h-3.5 text-cyan-400" /> Hum: 78% RH
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-mono bg-black/50 border border-emerald-500/20 px-2.5 py-1 rounded-lg text-amber-300">
                  <Sun className="w-3.5 h-3.5 text-amber-400" /> Temp: 28.4°C
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-mono bg-black/50 border border-emerald-500/20 px-2.5 py-1 rounded-lg text-teal-300">
                  <Wind className="w-3.5 h-3.5 text-teal-400" /> Dew Pt: 19°C
                </span>
              </div>
              <div className="text-[11px] font-mono text-zinc-300 mt-3 text-center">
                Live micro-climate feed integration
              </div>
            </div>
          </motion.div>

          {/* Card 4 (Full Span): RAG-Powered Answers with Live Typing */}
          <motion.div
            whileHover={{ y: -4 }}
            className="md:col-span-3 rounded-3xl p-7 bg-[#0c150f] border border-emerald-500/20 hover:border-emerald-400/50 shadow-lg relative overflow-hidden group"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Terminal className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">RAG-Powered Agronomic Corpus</h3>
                  <p className="text-xs text-zinc-300">
                    Live vector embeddings retrieved from agricultural research institutions &
                    patent filings.
                  </p>
                </div>
              </div>
              <Link
                to="/chat"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Open RAG Chat Console <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Terminal Window with Typing RAG Query */}
            <div className="rounded-2xl bg-black/70 border border-emerald-500/25 p-4 shadow-inner">
              <TypingRAGQuery />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. HOW IT WORKS (3 Steps with Stagger)                    */}
      {/* ========================================================= */}
      <section id="how-it-works" className="relative z-10 py-28 px-4 max-w-6xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-20">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-xs uppercase tracking-wider mb-3">
            <Layers className="w-3.5 h-3.5" />
            Workflow
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Three Steps to Full Crop Immunity
          </h2>
          <p className="text-zinc-300 mt-4 text-sm sm:text-base">
            From field snap to verified botanical prescription in under four seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {[
            {
              step: "01",
              title: "Upload & Capture",
              icon: UploadCloud,
              desc: "Snap a smartphone photo of the affected foliage or upload multispectral drone captures directly.",
            },
            {
              step: "02",
              title: "Spectral Color Detect",
              icon: Scan,
              desc: "Our neural model isolates lesion margins, extracts chromatic histograms, and spots pathogen signatures.",
            },
            {
              step: "03",
              title: "RAG Diagnosis & Action",
              icon: Sprout,
              desc: "The agricultural assistant queries indexed agronomic papers to recommend exact chemical and organic remediations.",
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.2 }}
                className="relative rounded-3xl p-8 bg-[#0a120d] border border-emerald-500/20 hover:border-emerald-400/60 transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <span className="font-mono text-3xl font-black text-emerald-500/30 group-hover:text-emerald-400 transition-colors">
                      {item.step}
                    </span>
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-zinc-300 mt-3 leading-relaxed">{item.desc}</p>
                </div>

                <div className="mt-8 pt-4 border-t border-emerald-500/10 flex items-center gap-1.5 text-xs font-mono text-emerald-400/70">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Real-time processed</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. FOOTER CTA (Spotlight / Vortex Background)             */}
      {/* ========================================================= */}
      <section className="relative z-10 py-32 px-4 overflow-hidden">
        {/* Vortex/Spotlight glow center */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-[800px] h-[500px] bg-gradient-to-r from-emerald-500/20 via-cyan-400/25 to-teal-500/20 blur-[130px] rounded-full transform -rotate-12" />
        </div>

        <div className="relative max-w-4xl mx-auto rounded-3xl p-10 sm:p-16 border border-emerald-400/30 bg-[#09130e]/80 backdrop-blur-2xl text-center shadow-[0_0_80px_rgba(16,185,129,0.15)]">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-black mx-auto flex items-center justify-center shadow-[0_0_35px_rgba(52,211,153,0.5)] mb-6">
            <Sprout className="w-8 h-8" />
          </div>

          <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
            Ready to Protect Your Harvest?
          </h2>
          <p className="text-zinc-300 mt-4 text-base sm:text-lg max-w-xl mx-auto">
            Try instant leaf diagnosis or converse with the RAG knowledge agent. No setup or
            hardware required.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/diagnose"
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 text-black font-bold text-sm tracking-wide shadow-[0_0_30px_rgba(52,211,153,0.4)] hover:shadow-[0_0_45px_rgba(52,211,153,0.7)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <span>Start Analyzing</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/chat"
              className="w-full sm:w-auto px-7 py-4 rounded-full bg-[#0a150f] border border-emerald-500/30 text-emerald-300 font-semibold text-sm hover:bg-emerald-500/10 hover:border-emerald-400 transition-all flex items-center justify-center gap-2"
            >
              Ask RAG Assistant
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. FOOTER (Minimal)                                       */}
      {/* ========================================================= */}
      <footer className="relative z-10 border-t border-emerald-500/15 bg-[#040805] py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-zinc-300">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-emerald-500 text-black flex items-center justify-center">
              <Sprout className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-zinc-300">AgriSense.ai</span>
            <span className="text-zinc-400">&bull; Spectral Crop Diagnostic AI</span>
          </div>

          <div className="flex items-center gap-6">
            <Link to="/" className="hover:text-emerald-400 transition-colors">
              Overview
            </Link>
            <Link to="/diagnose" className="hover:text-emerald-400 transition-colors">
              Diagnose
            </Link>
            <Link to="/chat" className="hover:text-emerald-400 transition-colors">
              RAG Assistant
            </Link>
            <a href="#features" className="hover:text-emerald-400 transition-colors">
              Technology
            </a>
          </div>

          <div className="font-mono text-[11px] text-zinc-400">
            &copy; {new Date().getFullYear()} AgriSense AI. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Keyframe Marquee helper animation style tag */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
