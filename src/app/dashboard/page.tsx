"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, deleteUser } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { syncUserProfile, getUserReleases, UserProfile, deleteReleaseAndCredits } from "@/lib/db";
import { deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/Button";
import { Wordmark } from "@/components/Wordmark";
import Link from "next/link";
import { Release } from "@/lib/db";

export default function Dashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth!, async (user) => {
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
    signOut(auth!);
    router.push("/");
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete your account? This will permanently delete your profile, all your releases, and all associated credits. This action cannot be undone."
    );
    
    if (!confirmDelete) return;
    
    setDeleting(true);
    try {
      const user = auth!.currentUser;
      if (!user) return;

      // 1. Delete all releases and their credits
      for (const release of releases) {
        await deleteReleaseAndCredits(release.id);
      }

      // 2. Delete the user profile document
      await deleteDoc(doc(db!, "users", user.uid));

      // 3. Delete the user from Firebase Auth
      await deleteUser(user);

      // 4. Redirect to home
      router.push("/");
    } catch (err) {
      console.error(err);
      alert("Error deleting account. You may need to log in again before deleting.");
      setDeleting(false);
    }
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

      {/* MY RELEASES SECTION */}
      <div className="bg-concrete p-8 border border-white/10 mb-8">
        <h2 className="text-2xl mb-6 text-hyper">My Releases</h2>
        
        {releases.length === 0 ? (
          <p className="font-sans text-paper/50 text-sm italic mb-6">You havent created any releases yet.</p>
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

      {/* DANGER ZONE */}
      <div className="bg-red-950/20 p-8 border border-red-500/20">
        <h2 className="text-2xl mb-2 text-red-500 font-display">Danger Zone</h2>
        <p className="font-sans text-sm text-paper/60 mb-6">
          Once you delete your account, there is no going back. Please be certain.
        </p>
        <Button 
          variant="outline" 
          onClick={handleDeleteAccount} 
          disabled={deleting}
          className="border-red-500 text-red-500 hover:bg-red-500 hover:text-void"
        >
          {deleting ? "Deleting..." : "Delete My Account"}
        </Button>
      </div>

    </main>
  );
}