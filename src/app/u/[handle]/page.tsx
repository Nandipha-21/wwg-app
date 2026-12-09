"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { getUserByHandle, getUserConfirmedCredits, getReleaseById, UserProfile, Credit, Release } from "@/lib/db";
import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/Button";
import Link from "next/link";

function ProfileContent() {
  const params = useParams();
  const router = useRouter();
  const handle = params.handle as string;
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [credits, setCredits] = useState<(Credit & { release?: Release })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      if (!handle) return;
      
      const userProfile = await getUserByHandle(handle);
      if (!userProfile) {
        setLoading(false);
        return;
      }
      
      setProfile(userProfile);
      
      // Fetch their confirmed credits
      const userCredits = await getUserConfirmedCredits(userProfile.phone);
      
      // We need to fetch the release details for each credit so we can display the title
      const creditsWithReleases = await Promise.all(
        userCredits.map(async (credit) => {
          const release = await getReleaseById(credit.releaseId);
          return { ...credit, release: release || undefined };
        })
      );
      
      setCredits(creditsWithReleases);
      setLoading(false);
    }

    fetchProfile();
  }, [handle]);

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    alert("Profile link copied!");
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
  
  if (!profile) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <Button variant="ghost" onClick={handleBack} className="mb-6 self-start px-0 text-sm tracking-widest text-paper/70 hover:text-hyper">
        ← BACK
      </Button>
      <h1 className="text-4xl mb-4 text-hyper">404</h1>
      <p className="font-sans text-paper/50">Profile not found.</p>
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
        <Button variant="ghost" onClick={handleShare}>Share Profile</Button>
      </header>

      <div className="flex flex-col items-start gap-4 mb-16">
        <h1 className="font-display text-5xl md:text-7xl leading-none text-hyper drop-shadow-[0_0_15px_rgba(255,0,127,0.3)]">
          @{profile.handle}
        </h1>
        <h2 className="font-display text-2xl text-paper">{profile.name}</h2>
        {profile.bio && (
          <p className="font-sans text-paper/70 text-lg max-w-xl">{profile.bio}</p>
        )}
      </div>

      <div className="w-full">
        <h2 className="font-display text-2xl text-toxic mb-6 border-b border-white/10 pb-2">Verified Credits</h2>
        
        {credits.length === 0 ? (
          <p className="font-sans text-paper/50 italic">No verified credits yet. The grind starts now.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {credits.map((credit) => (
              <div key={credit.id} className="flex justify-between items-center bg-concrete p-4 border border-white/5 hover:border-white/20 transition-colors">
                <div className="flex flex-col">
                  <span className="font-sans text-sm text-toxic mb-1 uppercase tracking-widest font-bold">
                    {credit.role}
                  </span>
                  <span className="font-display text-2xl">{credit.release?.title}</span>
                  <span className="font-sans text-sm text-paper/50">
                    by @{credit.release?.ownerHandle}
                  </span>
                </div>
                
                {credit.release && (
                  <Link href={`/r/${credit.release.slug}`}>
                    <Button variant="outline" className="text-sm px-4 py-2">View Release</Button>
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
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

export default function PublicProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-hyper font-display text-2xl animate-pulse">Loading...</div>}>
      <ProfileContent />
    </Suspense>
  );
}