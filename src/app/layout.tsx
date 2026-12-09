import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald" });

export const metadata: Metadata = {
  metadataBase: new URL('http://localhost:3000'), // Change this to your real domain later
  title: "WWG | Worldwide Group",
  description: "The proof layer for your work. Confirm your credits.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${oswald.variable} noise-bg min-h-screen flex flex-col`}>
        {children}
      </body>
    </html>
  );
}

