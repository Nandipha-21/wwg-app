"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/Button";
import { Release, Credit } from "@/lib/db";
import Link from "next/link";

// 1. Move the actual logic into an inner component
function ReleaseContent() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  
  const [release, setRelease] = useState<Release | null>(null);
  const [credits, setCredits] = useState<Credit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRelease() {
      if (!slug) return;
      
      const q = query(collection(db, "releases"), where("slug", "==", slug));
      const snap = await getDocs(q);
      
      if (snap.empty) {
        setLoading(false);
        return;
      }

      const releaseData = { id: snap.docs[0].id, ...snap.docs[0].data() } as Release;
      setRelease(releaseData);

      const creditsQuery = query(collection(db, "credits"), where("releaseId", "==", releaseData.id));
      const creditsSnap = await getDocs(creditsQuery);
      
      const creditsData: Credit[] = [];
      creditsSnap.forEach((doc) => {
        creditsData.push({ id: doc.id, ...doc.data() } as Credit);
      });
      
      setCredits(creditsData);
      setLoading(false);
    }

    fetchRelease();
  }, [slug]);

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    alert("Link copied to clipboard!");
  };
  const handleBack = () => router.back();

  if (loading) return (
    <main className="min-h-screen flex flex-col p-6 md:p-12 max-w-3xl mx-auto w-full">
      <Button variant="ghost" onClick={handleBack} className="self-start px-0 text-sm tracking-widest text-paper/70 hover:text-hyper">
        ← BACK
      </Button>
      <div className="flex flex-1 items-center justify-center text-hyper font-display text-2xl animate-pulse">Loading...</div>
    </main>
  );
  
  if (!release) return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <Button variant="ghost" onClick={handleBack} className="mb-6 self-start px-0 text-sm tracking-widest text-paper/70 hover:text-hyper">
        ← BACK
      </Button>
      <h1 className="text-4xl mb-4 text-hyper">404</h1>
      <p className="font-sans text-paper/50">Release not found.</p>
    </div>
  );

  return (
    <main className="min-h-screen flex flex-col p-6 md:p-12 max-w-3xl mx-auto w-full">
      <header className="mb-12 flex justify-between items-center border-b border-concrete pb-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" onClick={handleBack} className="px-0 text-sm tracking-widest text-paper/70 hover:text-hyper">
            ← BACK
          </Button>
          <Wordmark />
        </div>
        <Button variant="ghost" onClick={handleShare}>Share Link</Button>
      </header>

      <div className="flex flex-col items-start gap-4 mb-16">
        <span className="bg-hyper text-void font-display text-sm tracking-widest px-3 py-1 uppercase">
          {release.type}
        </span>
        <h1 className="font-display text-5xl md:text-7xl leading-none">
          {release.title}
        </h1>
        <p className="font-sans text-paper/50 text-lg">
          Released {release.date} by @{release.ownerHandle}
        </p>
      </div>

      <div className="w-full">
        <h2 className="font-display text-2xl text-toxic mb-6 border-b border-white/10 pb-2">The Crew</h2>
        <div className="flex flex-col gap-4">
          {credits.map((credit) => (
            <div key={credit.id} className="flex justify-between items-center bg-concrete p-4 border border-white/5">
              <div className="flex flex-col">
                <span className="font-display text-xl">{credit.name}</span>
                <span className="font-sans text-sm text-paper/50">{credit.role}</span>
              </div>
              
              {credit.status === "confirmed" ? (
                <span className="text-toxic text-2xl" title="Confirmed">✓</span>
              ) : (
                <span className="text-paper/20 text-sm font-sans uppercase tracking-widest">Pending</span>
              )}
            </div>
          ))}
        </div>
      </div>

           <div className="mt-24 pt-8 border-t border-concrete flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="font-sans text-sm text-paper/40 max-w-xl">
          Credits are confirmed by the people named. This is a record of credit, not a legal claim of ownership.
        </p>
        <div className="flex gap-4">
          <Link href="/privacy" className="font-sans text-xs text-paper/40 hover:text-paper transition-colors">Privacy Policy</Link>
          <Link href="/opt-out" className="font-sans text-xs text-paper/40 hover:text-paper transition-colors">Opt-Out</Link>
        </div>
      </div>

    </main>
  );
}

// 2. The default export wraps it in Suspense
export default function ReleasePageClient() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-hyper font-display text-2xl animate-pulse">Loading...</div>}>
      <ReleaseContent />
    </Suspense>
  );
}