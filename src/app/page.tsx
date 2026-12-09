import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/Button";
import Link from "next/link";

export default function Home() {
  return (
    <>
      {/* 1. The Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        className="fixed top-0 left-0 w-full h-full object-cover -z-20 pointer-events-none"
      >
        <source src="/homepage.mp4" type="video/mp4" />
      </video>

      {/* 2. The Dark Overlay */}
      <div className="fixed top-0 left-0 w-full h-full bg-void/80 -z-10 pointer-events-none" />

      {/* 3. Your Content */}
      <main className="relative z-10 flex-1 flex flex-col min-h-screen">
        
        <header className="sticky top-0 z-50 p-6 flex justify-between items-center bg-concrete/95 backdrop-blur-sm border-b border-white/5">
          <Wordmark />
          <nav className="flex gap-6 font-display text-sm tracking-widest uppercase">
            <Link href="/login" className="hover:text-hyper transition-colors text-paper">Sign In</Link>
          </nav>
        </header>

        <section className="flex-1 flex flex-col justify-center items-start p-6 md:p-24 max-w-5xl mx-auto w-full">
          <h1 className="font-display text-6xl md:text-[8rem] leading-[0.85] uppercase mb-8">
            The proof <br />
            <span className="text-hyper drop-shadow-[0_0_20px_rgba(255,0,127,0.4)]">behind</span> <br />
            the work.
          </h1>
          
          <p className="font-sans text-lg md:text-xl text-paper/70 max-w-2xl mb-12">
            Create a release. Credit the crew. Send the link. 
            <br />
            Confirm your role. Build your legacy.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link href="/login" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto text-xl px-12 py-4">Create a Release</Button>
            </Link>
            <Link href="/login" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto text-xl px-12 py-4">Confirm a Credit</Button>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="p-6 border-t border-concrete text-center flex gap-4 justify-center mt-auto">
          <Link href="/privacy" className="font-sans text-xs text-paper/50 hover:text-paper">Privacy Policy</Link>
          <Link href="/opt-out" className="font-sans text-xs text-paper/50 hover:text-paper">Opt-Out / Delete Data</Link>
        </footer>
      </main>
    </>
  );
}