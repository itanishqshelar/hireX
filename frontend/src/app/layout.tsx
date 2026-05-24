import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HireX â€” Agentic Job Search",
  description: "Upload your resume. Let AI find, rank, and prepare you for jobs.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className={`min-h-full flex flex-col bg-slate-950 text-slate-100 antialiased ${inter.className}`}>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
