import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#fff0f3] flex flex-col font-sans relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-[#ffb7c5]/30 to-transparent rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-gradient-to-tl from-[#ff477e]/10 to-transparent rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none"></div>

      <header className="flex items-center justify-between p-6 max-w-7xl mx-auto w-full relative z-10">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-[#ff477e] blur-md opacity-30 rounded-xl"></div>
            <img src="/logo.svg" alt="PageCrush Logo" className="w-10 h-10 relative" />
          </div>
          <span className="text-2xl font-serif font-bold text-[#ff477e] tracking-tight">PageCrush</span>
        </div>
        <nav className="flex items-center gap-6">
          <Link href="/sign-in" className="text-[#3d1a24] hover:text-[#ff477e] font-bold transition-colors">Log in</Link>
          <Link href="/sign-up">
            <Button className="bg-[#ff477e] hover:bg-[#e03e6e] text-white rounded-xl shadow-lg shadow-[#ff477e]/20 px-6 font-bold border-0">
              Start Free
            </Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-5xl mx-auto relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 backdrop-blur-sm border border-white/50 text-[#ff477e] font-bold text-sm mb-8 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff477e] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff477e]"></span>
          </span>
          A new way to express yourself
        </div>
        
        <h1 className="text-5xl md:text-[5.5rem] font-serif font-bold text-[#3d1a24] mb-8 leading-[1.1] tracking-tight">
          Emotion lives on <br className="hidden md:block"/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff477e] to-[#ffb7c5] relative">
            the internet.
            <div className="absolute -bottom-2 left-0 w-full h-3 bg-[#ff477e]/20 -rotate-1 skew-x-12"></div>
          </span>
        </h1>
        
        <p className="text-xl md:text-2xl text-[#3d1a24]/70 mb-12 max-w-3xl mx-auto leading-relaxed">
          Build glowing, animated, deeply personal pages to share with the people you care about.
          Like a message in a bottle for the digital age.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/sign-up">
            <Button size="lg" className="bg-[#ff477e] hover:bg-[#e03e6e] text-white rounded-2xl shadow-xl shadow-[#ff477e]/30 text-lg px-10 py-7 h-auto font-bold border-0 transition-transform hover:scale-105 active:scale-95">
              Start Creating
            </Button>
          </Link>
          <div className="text-sm font-bold text-[#3d1a24]/40 mt-4 sm:mt-0 sm:ml-4">
            No credit card required
          </div>
        </div>

        <div className="mt-24 relative w-full max-w-4xl aspect-video bg-white/80 backdrop-blur-md rounded-[2.5rem] shadow-2xl overflow-hidden border-2 border-white flex items-center justify-center group">
           <div className="absolute inset-0 bg-gradient-to-br from-[#fce4ec]/80 to-[#f8bbd9]/80 transition-opacity group-hover:opacity-80"></div>
           
           {/* Mock UI Elements floating */}
           <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-[#ff477e] rounded-full mix-blend-multiply filter blur-xl opacity-50 animate-pulse"></div>
           <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-[#ffb7c5] rounded-full mix-blend-multiply filter blur-xl opacity-50 animate-pulse" style={{animationDelay: '1s'}}></div>
           
           <div className="relative text-center transform group-hover:scale-105 transition-transform duration-500">
              <span className="font-serif italic text-4xl text-[#ff477e] drop-shadow-sm">Your canvas awaits...</span>
           </div>
        </div>
      </main>
    </div>
  );
}
