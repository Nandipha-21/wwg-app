"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/Button";
import { Wordmark } from "@/components/Wordmark";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Initialize invisible reCAPTCHA
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
          size: "invisible",
        });
      }

      // Firebase requires the phone number to be in E.164 format (e.g., +27821234567)
      // For this test, we assume the user types the full number with +27
      const formattedPhone = phone.startsWith("+") ? phone : `+27${phone.substring(1)}`;

      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, window.recaptchaVerifier);
      setConfirmationResult(confirmation);
      setStep("code");
    } catch (err: unknown) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "Invalid code. Try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!confirmationResult) throw new Error("No confirmation result");
      
      // Verify the code
     await confirmationResult.confirm(code);
      
      // If successful, the user is signed in. 
      // We will route them to the dashboard.
      // We'll build the DB user creation next round.
      router.push("/dashboard"); 
    } catch (err: unknown) {
      console.error(err);
      setError("Invalid code. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 min-h-screen">
      <div className="w-full max-w-md">
        <div className="mb-12 text-center">
          <Wordmark className="text-5xl" />
        </div>

        <div className="bg-concrete border border-white/10 p-8">
          {step === "phone" ? (
            <form onSubmit={handleSendCode} className="flex flex-col gap-6">
              <div>
                <h1 className="text-3xl mb-2 text-hyper">Enter Number</h1>
                <p className="font-sans text-paper/60 text-sm">
                  We&apos;ll send a code to verify your identity.
                </p>
              </div>

              <div>
                <label className="block font-display text-sm tracking-widest mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+27 82 123 4567"
                  className="w-full bg-void border border-white/20 p-4 text-paper font-sans focus:outline-none focus:border-hyper transition-colors"
                  required
                />
              </div>

              {error && <p className="text-red-500 text-sm font-sans">{error}</p>}

              <Button type="submit" disabled={loading} className="mt-4">
                {loading ? "Sending..." : "Send Code"}
              </Button>
              
              <div id="recaptcha-container"></div>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode} className="flex flex-col gap-6">
              <div>
                <h1 className="text-3xl mb-2 text-toxic">Verify Code</h1>
                <p className="font-sans text-paper/60 text-sm">
                  Sent to {phone}. Enter the 6-digit code.
                </p>
              </div>

              <div>
                <label className="block font-display text-sm tracking-widest mb-2">Verification Code</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="w-full bg-void border border-white/20 p-4 text-paper font-sans text-center tracking-[0.5em] text-2xl focus:outline-none focus:border-toxic transition-colors"
                  required
                  maxLength={6}
                />
              </div>

              {error && <p className="text-red-500 text-sm font-sans">{error}</p>}

              <Button type="submit" disabled={loading} className="mt-4">
                {loading ? "Verifying..." : "Confirm"}
              </Button>
              
              <button 
                type="button" 
                onClick={() => setStep("phone")}
                className="text-paper/50 text-sm font-sans hover:text-paper transition-colors mt-2"
              >
                Wrong number? Go back.
              </button>
            </form>
          )}
        </div>
      </div>
                    <p className="text-center text-xs text-paper/50 mt-2 font-sans">
                <Link href="/opt-out" className="underline hover:text-paper">Delete my data</Link>
              </p>
    </main>
  );
}