"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { syncUserProfile, createRelease, CreditInput, UserProfile } from "@/lib/db";
import { Button } from "@/components/Button";
import { Wordmark } from "@/components/Wordmark";
import Link from "next/link";

export default function NewRelease() {
  const router = useRouter();
  const handleBack = () => router.back();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  
  // Release state
  const [title, setTitle] = useState("");
  const [type, setType] = useState("song");
  const [date, setDate] = useState("");
  
  // Credits state
  const [credits, setCredits] = useState<CreditInput[]>([
    { name: "", phone: "", role: "" }
  ]);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) { router.push("/login"); return; }
      const userProfile = await syncUserProfile(user);
      if (!userProfile.handle) { router.push("/dashboard/setup"); return; }
      setProfile(userProfile);
    });
    return () => unsubscribe();
  }, [router]);

  const handleAddCreditRow = () => {
    setCredits([...credits, { name: "", phone: "", role: "" }]);
  };

  const handleCreditChange = (index: number, field: keyof CreditInput, value: string) => {
    const newCredits = [...credits];
    newCredits[index][field] = value;
    setCredits(newCredits);
  };

  const handleRemoveCreditRow = (index: number) => {
    if (credits.length === 1) return; // Keep at least one
    const newCredits = credits.filter((_, i) => i !== index);
    setCredits(newCredits);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    // Validate credits (filter out completely empty rows)
    const validCredits = credits.filter(c => c.name && c.phone && c.role);
    
    setSaving(true);
    try {
      await createRelease(
        profile.id,
        profile.handle,
        title,
        type,
        date,
        validCredits
      );
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Error creating release.");
      setSaving(false);
    }
  };

  if (!profile) return (
    <main className="min-h-screen flex flex-col p-6">
      <Button variant="ghost" onClick={handleBack} className="self-start px-0 text-sm tracking-widest text-paper/70 hover:text-hyper">
        ← BACK
      </Button>
      <div className="flex flex-1 items-center justify-center text-hyper font-display text-2xl animate-pulse">Loading...</div>
    </main>
  );

  return (
    <main className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full">
      <header className="flex justify-between items-center mb-12 border-b border-concrete pb-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" onClick={handleBack} className="px-0 text-sm tracking-widest text-paper/70 hover:text-hyper">
            ← BACK
          </Button>
          <Wordmark />
        </div>
        <span className="font-display tracking-widest text-sm text-paper/50">NEW RELEASE</span>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-12">
        
        {/* RELEASE DETAILS */}
        <section>
          <h1 className="text-4xl mb-6 text-hyper">1. The Work</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block font-display text-sm tracking-widest mb-2">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Summer Anthem (Single)"
                className="w-full bg-concrete border border-white/20 p-4 text-paper font-sans focus:outline-none focus:border-hyper transition-colors"
                required
              />
            </div>
            
            <div>
              <label className="block font-display text-sm tracking-widest mb-2">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-concrete border border-white/20 p-4 text-paper font-sans focus:outline-none focus:border-hyper transition-colors appearance-none"
              >
                <option value="song">Song</option>
                <option value="shoot">Shoot</option>
                <option value="drop">Drop</option>
                <option value="show">Show</option>
              </select>
            </div>

            <div>
              <label className="block font-display text-sm tracking-widest mb-2">Release Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-concrete border border-white/20 p-4 text-paper font-sans focus:outline-none focus:border-hyper transition-colors"
                required
              />
            </div>
          </div>
        </section>

        {/* CREDITS */}
        <section>
          <div className="flex justify-between items-end mb-6">
            <h1 className="text-4xl text-toxic">2. The Crew</h1>
            <Button type="button" variant="ghost" onClick={handleAddCreditRow} className="text-sm px-0">
              + Add Person
            </Button>
          </div>

          <div className="flex flex-col gap-4">
            {credits.map((credit, index) => (
              <div key={index} className="flex flex-col md:flex-row gap-4 items-end bg-concrete p-4 border border-white/10">
                <div className="flex-1 w-full">
                  <label className="block font-display text-xs tracking-widest mb-2 text-paper/50">Name</label>
                  <input
                    type="text"
                    value={credit.name}
                    onChange={(e) => handleCreditChange(index, "name", e.target.value)}
                    placeholder="e.g. Lerato"
                    className="w-full bg-void border border-white/20 p-3 text-paper font-sans focus:outline-none focus:border-toxic transition-colors"
                  />
                </div>
                <div className="flex-1 w-full">
                  <label className="block font-display text-xs tracking-widest mb-2 text-paper/50">Phone Number</label>
                  <input
                    type="tel"
                    value={credit.phone}
                    onChange={(e) => handleCreditChange(index, "phone", e.target.value)}
                    placeholder="+27 82 000 0000"
                    className="w-full bg-void border border-white/20 p-3 text-paper font-sans focus:outline-none focus:border-toxic transition-colors"
                  />
                </div>
                <div className="flex-1 w-full">
                  <label className="block font-display text-xs tracking-widest mb-2 text-paper/50">Role</label>
                  <input
                    type="text"
                    value={credit.role}
                    onChange={(e) => handleCreditChange(index, "role", e.target.value)}
                    placeholder="e.g. Producer"
                    className="w-full bg-void border border-white/20 p-3 text-paper font-sans focus:outline-none focus:border-toxic transition-colors"
                  />
                </div>
                {credits.length > 1 && (
                  <button 
                    type="button" 
                    onClick={() => handleRemoveCreditRow(index)}
                    className="p-3 text-red-500 hover:text-red-400 font-display text-sm border border-transparent hover:border-red-500/30 transition-all mb-[2px]"
                  >
                    REMOVE
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        <Button type="submit" disabled={saving || !title || !date} className="text-xl py-6">
          {saving ? "Burning..." : "Publish Release"}
        </Button>
      </form>
    </main>
  );
}