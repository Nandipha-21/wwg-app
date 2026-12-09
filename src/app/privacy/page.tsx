import { Wordmark } from "@/components/Wordmark";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen flex flex-col p-6 md:p-12 max-w-3xl mx-auto w-full">
      <header className="mb-12 border-b border-concrete pb-6">
        <Wordmark />
      </header>

      <div className="prose prose-invert prose-p:text-paper/70 prose-headings:text-paper prose-a:text-hyper max-w-none">
        <h1 className="text-4xl mb-8 text-hyper">Privacy Policy</h1>
        
        <p className="font-sans text-lg mb-6">
          We collect your phone number, your display name, and the work you add. We use your phone number only to sign you in and to send credit confirmation requests.
        </p>
        
        <p className="font-sans text-lg mb-6">
          We never show phone numbers publicly and never sell your information. If someone credits you and you dont respond, we delete your number after thirty days.
        </p>

        <p className="font-sans text-lg mb-6">
          You can ask us to delete your account and all your information at any time by contacting us at <a href="mailto:WWG@gmail.com" className="text-hyper underline">WWG@gmail.com</a>.
        </p>

        <p className="font-sans text-lg mb-6">
          We keep your information only as long as your account exists. For questions or complaints, contact <strong>[Ntandoyenkosi Maholwana]</strong>, our Information Officer, at <a href="mailto:WWG.Information.Officer@gmail.com" className="text-hyper underline">WWG.Information.Officer@gmail.com</a>.
        </p>
      </div>
    </main>
  );
}