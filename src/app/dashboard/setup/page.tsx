"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { updateUserProfile, syncUserProfile } from "@/lib/db";
import { Button } from "@/components/Button";
import { Wordmark } from "@/components/Wordmark";

export default function SetupProfile() {
  const router = useRouter();
  const handleBack = () => router.back();
  const [userId, setUserId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        const profile = await syncUserProfile(user);
        // If they already have a handle, they shouldn't be here
        if (profile.handle) {
          router.push("/dashboard");
        } else {
          setLoading(false);
        }
      } else {
        router.push("/login");
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);

    try {
      // Clean the handle (remove spaces, make lowercase, remove @)
      const cleanHandle = handle.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

      await updateUserProfile(userId, {
        name,
        handle: cleanHandle,
        bio,
      });

      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Error saving profile. Try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <main className="min-h-screen flex flex-col p-6">
      <Button variant="ghost" onClick={handleBack} className="self-start px-0 text-sm tracking-widest text-paper/70 hover:text-hyper">
        ← BACK
      </Button>
      <div className="flex flex-1 items-center justify-center text-hyper font-display text-2xl animate-pulse">Loading...</div>
    </main>
  );

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 min-h-screen">
      <div className="w-full max-w-md">
        <Button variant="ghost" onClick={handleBack} className="mb-8 px-0 text-sm tracking-widest text-paper/70 hover:text-hyper">
          ← BACK
        </Button>
        <div className="mb-12 text-center">
          <Wordmark className="text-5xl" />
        </div>

        <div className="bg-concrete border border-white/10 p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div>
              <h1 className="text-3xl mb-2 text-hyper">Set Up Profile</h1>
              <p className="font-sans text-paper/60 text-sm">
                This is how the crew will find you.
              </p>
            </div>

            <div>
              <label className="block font-display text-sm tracking-widest mb-2">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sipho The Producer"
                className="w-full bg-void border border-white/20 p-4 text-paper font-sans focus:outline-none focus:border-hyper transition-colors"
                required
              />
            </div>

            <div>
              <label className="block font-display text-sm tracking-widest mb-2">Handle</label>
              <div className="flex items-center bg-void border border-white/20 focus-within:border-hyper transition-colors">
                <span className="pl-4 text-paper/50 font-sans">wwg.app/u/</span>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="sipho"
                  className="w-full bg-transparent p-4 text-paper font-sans focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-display text-sm tracking-widest mb-2">Bio (Optional)</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Producer. Engineer. Cape Town."
                className="w-full bg-void border border-white/20 p-4 text-paper font-sans focus:outline-none focus:border-hyper transition-colors resize-none h-24"
              />
            </div>

            <Button type="submit" disabled={saving || !name || !handle}>
              {saving ? "Saving..." : "Enter The Group"}
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}