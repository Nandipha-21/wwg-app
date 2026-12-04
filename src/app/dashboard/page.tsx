"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { syncUserProfile, getUserReleases, UserProfile } from "@/lib/db";
import { Button } from "@/components/Button";
import { Wordmark } from "@/components/Wordmark";
import Link from "next/link";
import { Timestamp } from "firebase/firestore"; 

interface Release {
  id: string;
  title: string;
  type: string;
  date: string;
  slug: string;
  createdAt: Timestamp; // <--- Changed from any to Timestamp
}

export default function Dashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/login");
        return;
      }

      const userProfile = await syncUserProfile(user);
      
      if (!userProfile.handle) {
        router.push("/dashboard/setup");
        return;
      }

      setProfile(userProfile);
      
      const userReleases = await getUserReleases(user.uid);
      setReleases(userReleases);
      
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogout = () => {
    signOut(auth);
    router.push("/");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-hyper font-display text-2xl animate-pulse">Loading...</div>;

  return (
    <main className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full">
      <header className="flex justify-between items-center mb-12 border-b border-concrete pb-6">
        <Wordmark />
        <div className="flex items-center gap-6">
         <Link href={`/u/${profile?.handle}`} className="font-display tracking-widest text-sm text-paper/50 hover:text-hyper transition-colors">
  @{profile?.handle}
</Link>
          <Button variant="ghost" onClick={handleLogout}>Sign Out</Button>
        </div>
      </header>

      <h1 className="text-5xl mb-2">Yo, {profile?.name.split(' ')[0]}</h1>
      <p className="font-sans text-paper/60 mb-8">Welcome to the Worldwide Group.</p>

      <div className="bg-concrete p-8 border border-white/10 mb-8">
        <h2 className="text-2xl mb-6 text-hyper">My Releases</h2>
        
        {releases.length === 0 ? (
          <p className="font-sans text-paper/50 text-sm italic mb-6">You haven&apos;t created any releases yet.</p>
        ) : (
          <div className="flex flex-col gap-4 mb-6">
            {releases.map((release) => (
              <div key={release.id} className="flex justify-between items-center border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-display text-xl">{release.title}</h3>
                  <p className="font-sans text-sm text-paper/50">{release.type} • {release.date}</p>
                </div>
                <Link href={`/r/${release.slug}`}>
                  <Button variant="outline" className="text-sm px-4 py-2">View Page</Button>
                </Link>
              </div>
            ))}
          </div>
        )}
        
        <Link href="/dashboard/new">
          <Button>Create a Release</Button>
        </Link>
      </div>
    </main>
  );
}