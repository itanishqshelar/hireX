"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { uploadResume } from "@/lib/api";
import { CandidateProfile } from "@/lib/types";

export default function LandingPage() {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function handleFile(file: File) {
    setLoading(true);
    setError("");
    try {
      const profile: CandidateProfile = await uploadResume(file);
      sessionStorage.setItem("hirex_profile", JSON.stringify(profile));
      router.push("/dashboard");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-slate-950">
      <div className="text-center mb-12 max-w-2xl">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 rounded-full px-4 py-1.5 text-indigo-400 text-sm mb-6 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
          <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse inline-block shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
          AI-Powered Job Search Agent
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold mb-6 bg-gradient-to-br from-white via-indigo-100 to-indigo-400 bg-clip-text text-transparent leading-tight tracking-tight">
          Your AI job search,<br />fully automated.
        </h1>
        <p className="text-slate-400 text-lg md:text-xl font-light">
          Upload your resume. HireX finds jobs, ranks them by fit, writes cover
          letters, and preps you for interviews — all in seconds.
        </p>
      </div>

      <div
        onClick={() => !loading && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={[
          "w-full max-w-lg border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200",
          dragging
            ? "border-indigo-400 bg-indigo-500/10 scale-[1.02]"
            : "border-slate-700 bg-slate-900/50 hover:border-slate-500 hover:bg-slate-900",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.doc"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-300 font-medium">Analyzing resume...</p>
            <p className="text-slate-500 text-sm">Extracting skills, experience & goals</p>
          </div>
        ) : (
          <>
            <div className="text-4xl mb-3">📄</div>
            <p className="text-slate-200 font-semibold text-lg mb-1">Drop your resume here</p>
            <p className="text-slate-500 text-sm">PDF or DOCX · Max 5MB</p>
          </>
        )}
      </div>

      {error && (
        <div className="mt-4 text-center">
          <p className="text-red-400 text-sm">{error}</p>
          <p className="text-slate-600 text-xs mt-1">
            Hitting: {process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000"}
          </p>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 mt-10">
        {["Multi-portal job search", "AI match scoring", "Cover letter generator",
          "Interview prep", "Application tracker", "Gap analysis"].map((f) => (
          <span key={f} className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-full text-sm text-slate-400">
            {f}
          </span>
        ))}
      </div>
    </main>
  );
}
