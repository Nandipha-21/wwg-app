"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db, auth } from "@/lib/firebase"; // Import auth
import { onAuthStateChanged } from "firebase/auth"; // Import auth listener
import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/Button";
import { Release, Credit } from "@/lib/db";
import Link from "next/link";

function ReleaseContent() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  
  const [release, setRelease] = useState<Release | null>(null);
  const [credits, setCredits] = useState<Credit[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false); // Check if current user is the creator

  useEffect(() => {
    // Check if the logged-in user is the owner
    const unsubscribe = onAuthStateChanged(auth!, (user) => {
      if (user) {
        setIsOwner(user.uid === release?.ownerId);
      }
    });

    async function fetchRelease() {
      if (!slug) return;
      
      const q = query(collection(db!, "releases"), where("slug", "==", slug));
      const snap = await getDocs(q);
      
      if (snap.empty) {
        setLoading(false);
        return;
      }

      const releaseData = { id: snap.docs[0].id, ...snap.docs[0].data() } as Release;
      setRelease(releaseData);
      
      // Update owner check once release is loaded
      if (auth?.currentUser) {
        setIsOwner(auth.currentUser.uid === releaseData.ownerId);
      }

      const creditsQuery = query(collection(db!, "credits"), where("releaseId", "==", releaseData.id));
      const creditsSnap = await getDocs(creditsQuery);
      
      const creditsData: Credit[] = [];
      creditsSnap.forEach((doc) => {
        creditsData.push({ id: doc.id, ...doc.data() } as Credit);
      });
      
      setCredits(creditsData);
      setLoading(false);
    }

    fetchRelease();
    return () => unsubscribe();
  }, [slug, release?.ownerId]);

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    alert("Public Release Link copied!");
  };

  const handleCopyConfirmLink = (token: string, name: string) => {
    const url = `${window.location.origin}/c/${token}`;
    navigator.clipboard.writeText(url);
    alert(`Confirmation link for ${name} copied! Send this to them on WhatsApp.`);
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
        <Button variant="ghost" onClick={handleShare}>Share Public Link</Button>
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
            <div key={credit.id} className="flex flex-col md:flex-row justify-between md:items-center bg-concrete p-4 border border-white/5 gap-4">
              <div className="flex flex-col">
                <span className="font-display text-xl">{credit.name}</span>
                <span className="font-sans text-sm text-paper/50">{credit.role}</span>
              </div>
              
              <div className="flex items-center gap-4">
                {credit.status === "confirmed" ? (
                  <span className="text-toxic text-2xl" title="Confirmed">✓</span>
                ) : (
                  <span className="text-paper/20 text-sm font-sans uppercase tracking-widest">Pending</span>
                )}

                {/* IF YOU ARE THE OWNER AND IT'S PENDING, SHOW THE COPY BUTTON */}
                {isOwner && credit.status === "pending" && (
                  <Button 
                    variant="outline" 
                    onClick={() => handleCopyConfirmLink(credit.token, credit.name)}
                    className="text-xs px-3 py-2 border-hyper text-hyper hover:bg-hyper hover:text-void"
                  >
                    Copy Confirm Link
                  </Button>
                )}
              </div>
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

export default function ReleasePageClient() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-hyper font-display text-2xl animate-pulse">Loading...</div>}>
      <ReleaseContent />
    </Suspense>
  );
}