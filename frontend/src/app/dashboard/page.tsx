"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CandidateProfile } from "@/lib/types";
import { getOpportunities } from "@/lib/api";

const OPP_CACHE_KEY = "hirex_opportunities";

export default function DashboardPage() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [opportunities, setOpportunities] = useState<{ suggested_roles: { title: string; reason: string }[] } | null>(null);
  const [loadingOpp, setLoadingOpp] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const raw = sessionStorage.getItem("hirex_profile");
    if (!raw) { router.push("/"); return; }
    const p: CandidateProfile = JSON.parse(raw);
    setProfile(p);

    // Use cached opportunities if available
    const cached = sessionStorage.getItem(OPP_CACHE_KEY);
    if (cached) {
      setOpportunities(JSON.parse(cached));
      return;
    }

    setLoadingOpp(true);
    getOpportunities(p)
      .then((d) => {
        setOpportunities(d as typeof opportunities);
        sessionStorage.setItem(OPP_CACHE_KEY, JSON.stringify(d));
      })
      .catch(() => {})
      .finally(() => setLoadingOpp(false));
  }, [router]);

  function refreshOpportunities() {
    if (!profile) return;
    sessionStorage.removeItem(OPP_CACHE_KEY);
    setOpportunities(null);
    setLoadingOpp(true);
    getOpportunities(profile)
      .then((d) => {
        setOpportunities(d as typeof opportunities);
        sessionStorage.setItem(OPP_CACHE_KEY, JSON.stringify(d));
      })
      .catch(() => {})
      .finally(() => setLoadingOpp(false));
  }

  if (!profile) return null;

  return (
    <main className="max-w-5xl mx-auto px-4 py-10 w-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Your Career Profile</h1>
          <p className="text-slate-400 text-sm mt-1">Extracted from your resume by AI</p>
        </div>
        <Link
          href="/jobs"
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors"
        >
          Find Jobs →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Summary */}
        <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h2 className="text-xs uppercase text-slate-500 font-semibold mb-2 tracking-wider">Summary</h2>
          <p className="text-slate-300">{profile.summary}</p>
        </div>

        {/* Skills */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h2 className="text-xs uppercase text-slate-500 font-semibold mb-3 tracking-wider">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((s) => (
              <span key={s} className="px-2.5 py-1 bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 rounded-lg text-sm">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h2 className="text-xs uppercase text-slate-500 font-semibold mb-3 tracking-wider">Details</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Experience</span>
              <span className="text-slate-200">{profile.experience_years} years</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Target roles</span>
              <span className="text-slate-200 text-right">{profile.preferred_roles.join(", ")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Education</span>
              <span className="text-slate-200 text-right">{profile.education[0] ?? "—"}</span>
            </div>
          </div>
        </div>

        {/* Projects */}
        {profile.projects.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h2 className="text-xs uppercase text-slate-500 font-semibold mb-3 tracking-wider">Projects</h2>
            <ul className="space-y-1.5 text-sm text-slate-300">
              {profile.projects.slice(0, 4).map((p, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-indigo-400 mt-0.5">▸</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* AI Opportunities */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs uppercase text-slate-500 font-semibold tracking-wider">
              AI-Discovered Opportunities
            </h2>
            {opportunities && !loadingOpp && (
              <button
                onClick={refreshOpportunities}
                className="text-xs text-slate-600 hover:text-slate-400 transition-colors"
              >
                ↻ Refresh
              </button>
            )}
          </div>
          {loadingOpp ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-slate-800 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : opportunities?.suggested_roles ? (
            <div className="space-y-2">
              {opportunities.suggested_roles.slice(0, 4).map((r, i) => (
                <div key={i} className="bg-slate-800/60 rounded-xl px-3 py-2.5">
                  <p className="text-slate-200 text-sm font-medium">{r.title}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{r.reason}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-sm">Could not load suggestions.</p>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <Link
          href="/jobs"
          className="flex-1 text-center bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          Search Jobs for Me
        </Link>
        <Link
          href="/tracker"
          className="px-5 text-center bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-3 rounded-xl transition-colors"
        >
          My Applications
        </Link>
      </div>
    </main>
  );
}
