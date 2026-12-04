"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import { getCreditByToken, getReleaseById, updateCreditStatus, Credit, Release } from "@/lib/db";
import { Button } from "@/components/Button";
import { Wordmark } from "@/components/Wordmark";
import Link from "next/link";

// 1. The inner component that does the work
function ConfirmContent() {
  const params = useParams();
  const token = params.token as string;
  
  const [credit, setCredit] = useState<Credit | null>(null);
  const [release, setRelease] = useState<Release | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [status, setStatus] = useState<"idle" | "confirmed" | "disputed">("idle");

  useEffect(() => {
    async function fetchData() {
      if (!token) return;
      
      const creditData = await getCreditByToken(token);
      if (!creditData) {
        setLoading(false);
        return;
      }
      
      setCredit(creditData);
      
      const releaseData = await getReleaseById(creditData.releaseId);
      setRelease(releaseData);
      
      if (creditData.status !== "pending") {
        setStatus(creditData.status as "confirmed" | "disputed");
      }
      
      setLoading(false);
    }

    fetchData();
  }, [token]);

  const handleAction = async (action: "confirmed" | "disputed") => {
    if (!credit) return;
    setUpdating(true);
    try {
      await updateCreditStatus(credit.id, action);
      setStatus(action);
    } catch (err) {
      console.error(err);
      alert("Something went wrong.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-hyper font-display text-2xl animate-pulse">Loading...</div>;
  
  if (!credit || !release) return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <Wordmark className="mb-12" />
      <h1 className="text-4xl text-hyper mb-4">Link Expired</h1>
      <p className="font-sans text-paper/50">This confirmation link is invalid or has expired.</p>
    </main>
  );

  return (
    <main className="min-h-screen flex flex-col p-6 items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-12">
          <Wordmark className="text-5xl mb-4" />
          <p className="font-display tracking-widest text-paper/50 text-sm">CREDIT CONFIRMATION</p>
        </div>

        <div className="bg-concrete border border-white/10 p-8">
          {status === "idle" ? (
            <div className="flex flex-col gap-6">
              <div>
                <p className="font-sans text-paper/70 mb-2">
                  <span className="font-display text-xl text-paper">@{release.ownerHandle}</span> has credited you on:
                </p>
                <h1 className="font-display text-4xl text-hyper mb-2">{release.title}</h1>
                <p className="font-sans text-paper/50">Released {release.date}</p>
              </div>

              <div className="bg-void p-4 border border-white/10">
                <p className="font-display text-sm tracking-widest text-paper/50 mb-1">YOUR ROLE</p>
                <p className="font-display text-2xl text-toxic">{credit.role}</p>
              </div>

              <div className="flex flex-col gap-3 mt-4">
                <Button 
                  onClick={() => handleAction("confirmed")} 
                  disabled={updating}
                  className="w-full text-xl py-4"
                >
                  {updating ? "Saving..." : "Confirm This Role"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleAction("disputed")} 
                  disabled={updating}
                  className="w-full text-sm py-3 border-white/20 text-paper/50 hover:border-red-500 hover:text-red-500"
                >
                  
                </Button>
              </div>
            </div>
          ) : status === "confirmed" ? (
            <div className="flex flex-col gap-6 text-center py-8">
              <h1 className="text-4xl text-toxic mb-2">Confirmed.</h1>
              <p className="font-sans text-paper/70">
                You are now officially credited on <br/><span className="text-paper font-bold">{release.title}</span>.
              </p>
              <p className="font-sans text-paper/50 text-sm mt-4">
                Your profile is building. View the page below.
              </p>
              <Link href={`/r/${release.slug}`} className="mt-4">
                <Button variant="outline" className="w-full">View Release Page</Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-6 text-center py-8">
              <h1 className="text-4xl text-red-500 mb-2">Disputed.</h1>
              <p className="font-sans text-paper/70">
                Your credit has been removed and the creator has been notified.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

// 2. The default export that satisfies Next.js 16
export default function ConfirmCreditPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-hyper font-display text-2xl animate-pulse">Loading...</div>}>
      <ConfirmContent />
    </Suspense>
  );
}