"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Profile" },
  { href: "/jobs",      label: "Jobs"    },
  { href: "/tracker",   label: "Tracker" },
];

export default function Navbar() {
  const path = usePathname();
  if (path === "/") return null;

  return (
    <nav className="border-b border-slate-800/60 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/" className="font-bold text-lg text-white tracking-tight">
          Hire<span className="text-indigo-400">X</span>
        </Link>
        <div className="flex items-center gap-1">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-medium transition-colors",
                path.startsWith(href)
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
