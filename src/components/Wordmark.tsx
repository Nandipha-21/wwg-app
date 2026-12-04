import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group inline-block", className)}>
      <span className="font-display text-4xl font-bold tracking-tightest text-hyper transition-all duration-300 group-hover:text-toxic group-hover:drop-shadow-[0_0_15px_rgba(0,255,0,0.8)] drop-shadow-[0_0_10px_rgba(255,0,127,0.6)]">
        WWG
      </span>
    </Link>
  );
}