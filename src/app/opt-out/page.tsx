"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { deleteCreditsByPhone } from "@/lib/db";
import { Button } from "@/components/Button";
import { Wordmark } from "@/components/Wordmark";
import Link from "next/link";

export default function OptOutPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code" | "success">("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth!, "recaptcha-container", {
          size: "invisible",
        });
      }

      // Format phone (assuming SA +27 if no +)
      const formattedPhone = phone.startsWith("+") ? phone : `+27${phone.substring(1)}`;

      const confirmation = await signInWithPhoneNumber(auth!, formattedPhone, window.recaptchaVerifier);
      setConfirmationResult(confirmation);
      setStep("code");
    } catch (err: unknown) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "Failed to send code. Check your phone number.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!confirmationResult) throw new Error("No confirmation result");
      
      // 1. Verify the code (this logs them in temporarily)
      const result = await confirmationResult.confirm(code);
      const user = result.user;

      // 2. Delete all credits tied to this phone number
      if (user.phoneNumber) {
        await deleteCreditsByPhone(user.phoneNumber);
      }

      // 3. Log them out immediately (we don't want them to have an account)
      await signOut(auth!);

      // 4. Show success state
      setStep("success");
    } catch (err: unknown) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "Invalid code. Try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col p-6 items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-12">
          {/* FIXED: Removed the outer Link tag */}
          <Wordmark className="text-5xl" />
          <p className="font-display tracking-widest text-paper/50 text-sm mt-4">DATA REMOVAL</p>
        </div>

        <div className="bg-concrete border border-white/10 p-8">
          {step === "phone" && (
            <form onSubmit={handleSendCode} className="flex flex-col gap-6">
              <div>
                <h1 className="text-3xl mb-2 text-red-500">Opt Out</h1>
                <p className="font-sans text-paper/60 text-sm">
                  Enter your number to delete your data and remove any pending credits.
                </p>
              </div>

              <div>
                <label className="block font-display text-sm tracking-widest mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+27 82 123 4567"
                  className="w-full bg-void border border-white/20 p-4 text-paper font-sans focus:outline-none focus:border-red-500 transition-colors"
                  required
                />
              </div>

              {error && <p className="text-red-500 text-sm font-sans">{error}</p>}

              <Button type="submit" disabled={loading} className="mt-4 bg-red-500 hover:bg-red-600 text-void">
                {loading ? "Sending..." : "Send Verification Code"}
              </Button>
              <div id="recaptcha-container"></div>
            </form>
          )}

          {step === "code" && (
            <form onSubmit={handleVerifyAndDelete} className="flex flex-col gap-6">
              <div>
                <h1 className="text-3xl mb-2 text-red-500">Verify & Delete</h1>
                <p className="font-sans text-paper/60 text-sm">
                  Sent to {phone}. Enter the code to permanently remove your data.
                </p>
              </div>

              <div>
                <label className="block font-display text-sm tracking-widest mb-2">Verification Code</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="w-full bg-void border border-white/20 p-4 text-paper font-sans text-center tracking-[0.5em] text-2xl focus:outline-none focus:border-red-500 transition-colors"
                  required
                  maxLength={6}
                />
              </div>

              {error && <p className="text-red-500 text-sm font-sans">{error}</p>}

              <Button type="submit" disabled={loading} className="mt-4 bg-red-500 hover:bg-red-600 text-void">
                {loading ? "Deleting..." : "Permanently Delete Data"}
              </Button>
            </form>
          )}

          {step === "success" && (
            <div className="flex flex-col gap-6 text-center py-8">
              <h1 className="text-4xl text-toxic mb-2">Deleted.</h1>
              <p className="font-sans text-paper/70">
                Your number has been removed from our system. Any pending credits tied to you have been deleted.
              </p>
              <Link href="/" className="mt-4">
                <Button variant="outline" className="w-full">Return to Home</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}