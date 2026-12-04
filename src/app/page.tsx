import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/Button";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1 flex flex-col">
      <header className="p-6 flex justify-between items-center border-b border-concrete">
        <Wordmark />
        <nav className="flex gap-6 font-display text-sm tracking-widest uppercase">
          <Link href="/login" className="hover:text-hyper transition-colors">Sign In</Link>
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
    </main>
  );
}