import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { createPage } from "@workspace/api-client-react";
import { addLocalPageId } from "@/lib/localPages";

export default function Landing() {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    setLoading(true);
    try {
      const page = await createPage({ title: "My Page", theme: "romantic" });
      addLocalPageId(page.id);
      setLocation(`/editor/${page.id}`);
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fff0f3] flex flex-col font-sans relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 left-0 w-[700px] h-[700px] bg-gradient-to-br from-[#ffb7c5]/40 to-transparent rounded-full blur-3xl -translate-x-1/3 -translate-y-1/3 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-gradient-to-tl from-[#ff477e]/15 to-transparent rounded-full blur-3xl translate-x-1/4 translate-y-1/4 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-[#ffb7c5]/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      {/* Nav */}
      <header className="flex items-center justify-between px-8 py-6 max-w-screen-2xl mx-auto w-full relative z-10">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-[#ff477e] blur-md opacity-40 rounded-xl" />
            <img src="/logo.svg" alt="PageCrush" className="w-11 h-11 relative" />
          </div>
          <span className="text-3xl font-serif font-bold text-[#ff477e] tracking-tight">PageCrush</span>
        </div>
        <nav className="flex items-center gap-4">
          <Button
            variant="ghost"
            className="text-[#3d1a24] hover:text-[#ff477e] font-bold text-base"
            onClick={() => setLocation("/dashboard")}
          >
            My Pages
          </Button>
          <Button
            className="bg-[#ff477e] hover:bg-[#e03e6e] text-white rounded-xl shadow-lg shadow-[#ff477e]/20 px-7 py-2 font-bold border-0 text-base"
            onClick={handleStart}
            disabled={loading}
          >
            {loading ? "Creating..." : "Start Free"}
          </Button>
        </nav>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center relative z-10 pt-8 pb-20">
        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/60 backdrop-blur-sm border border-white/60 text-[#ff477e] font-bold text-sm mb-10 shadow-sm">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff477e] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#ff477e]" />
          </span>
          No account needed — just start making
        </div>

        <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-[6.5rem] xl:text-[8rem] font-serif font-bold text-[#3d1a24] mb-8 leading-[1.05] tracking-tight max-w-6xl">
          Emotion lives on{" "}
          <span className="relative inline-block">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff477e] to-[#ff8fab]">
              the internet.
            </span>
            <span className="absolute -bottom-3 left-0 w-full h-4 bg-[#ff477e]/15 -rotate-1 rounded-full" />
          </span>
        </h1>

        <p className="text-xl sm:text-2xl md:text-3xl text-[#3d1a24]/60 mb-14 max-w-3xl mx-auto leading-relaxed font-light">
          Build glowing, animated, deeply personal pages to share with the people you care about.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-5">
          <Button
            size="lg"
            className="bg-[#ff477e] hover:bg-[#e03e6e] text-white rounded-2xl shadow-2xl shadow-[#ff477e]/30 text-xl px-14 py-8 h-auto font-bold border-0 transition-all hover:scale-105 active:scale-95 hover:shadow-[#ff477e]/40"
            onClick={handleStart}
            disabled={loading}
          >
            {loading ? "Creating your page..." : "✦ Start Creating"}
          </Button>
          <button
            className="text-sm font-semibold text-[#3d1a24]/40 hover:text-[#ff477e] transition-colors"
            onClick={() => setLocation("/dashboard")}
          >
            See my pages →
          </button>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3 mt-16 text-sm font-semibold text-[#3d1a24]/50">
          {["💖 Drag & drop editor", "✨ 3 beautiful themes", "🌐 Shareable link", "🎭 Visitor reactions", "🖼 Image uploads"].map(f => (
            <span key={f} className="px-4 py-2 rounded-full bg-white/50 border border-white/60 backdrop-blur-sm">
              {f}
            </span>
          ))}
        </div>

        {/* Big mock canvas */}
        <div className="mt-20 relative w-full max-w-6xl aspect-[16/8] bg-white/70 backdrop-blur-md rounded-[3rem] shadow-2xl overflow-hidden border-2 border-white group">
          <div className="absolute inset-0 bg-gradient-to-br from-[#fce4ec]/80 via-[#fff0f3]/40 to-[#ffd6e7]/60" />

          <div className="absolute top-1/4 left-1/5 w-48 h-48 bg-[#ff477e] rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-pulse" />
          <div className="absolute bottom-1/4 right-1/5 w-56 h-56 bg-[#ffb7c5] rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute top-1/2 right-1/3 w-32 h-32 bg-[#ff8fab] rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse" style={{ animationDelay: "2s" }} />

          {/* Fake editor elements */}
          <div className="absolute top-[20%] left-[15%] bg-white/80 backdrop-blur-sm rounded-2xl px-6 py-3 shadow-lg border border-pink-100 font-serif text-2xl text-[#ff477e] rotate-[-2deg] select-none">
            I love you ♡
          </div>
          <div className="absolute top-[15%] right-[20%] text-5xl select-none animate-bounce" style={{ animationDelay: "0.5s" }}>🌸</div>
          <div className="absolute bottom-[25%] left-[25%] bg-[#ff477e]/10 rounded-full w-20 h-20 border-2 border-[#ff477e]/30 select-none" />
          <div className="absolute top-[45%] right-[15%] bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 shadow font-bold text-[#ff477e] text-sm select-none">
            💌 Open me
          </div>
          <div className="absolute bottom-[20%] right-[30%] text-4xl select-none" style={{ animationDelay: "1.5s" }}>✨</div>

          <div className="absolute inset-0 flex items-end justify-center pb-8 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <span className="text-[#ff477e]/60 font-serif italic text-lg">Your canvas awaits...</span>
          </div>
        </div>
      </main>
    </div>
  );
}
