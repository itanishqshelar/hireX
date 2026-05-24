"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CandidateProfile, JobMatch } from "@/lib/types";
import { searchJobs, saveApplication, generateCoverLetter, generateInterviewPrep } from "@/lib/api";
import { cn, scoreColor, scoreBg } from "@/lib/utils";

const JOBS_CACHE_KEY = "hirex_jobs";

export default function JobsPage() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [jobs, setJobs] = useState<JobMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<JobMatch | null>(null);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [loadingCL, setLoadingCL] = useState(false);
  const [interviewPrep, setInterviewPrep] = useState<Record<string, string[]> | null>(null);
  const [loadingPrep, setLoadingPrep] = useState(false);
  const [saved, setSaved] = useState<Set<string>>(() => new Set());
  const router = useRouter();

  useEffect(() => {
    const raw = sessionStorage.getItem("hirex_profile");
    if (!raw) { router.push("/"); return; }
    setProfile(JSON.parse(raw));

    // Restore cached jobs
    const cached = sessionStorage.getItem(JOBS_CACHE_KEY);
    if (cached) {
      const parsed: JobMatch[] = JSON.parse(cached);
      setJobs(parsed);
      if (parsed.length > 0) setSelected(parsed[0]);
    }
  }, [router]);

  async function search() {
    if (!profile) return;
    setLoading(true);
    setJobs([]);
    setSelected(null);
    setCoverLetter("");
    setInterviewPrep(null);
    try {
      const results = await searchJobs(profile, remoteOnly ? { remote_only: true } : undefined) as JobMatch[];
      setJobs(results);
      if (results.length > 0) setSelected(results[0]);
      sessionStorage.setItem(JOBS_CACHE_KEY, JSON.stringify(results));
    } catch {
      alert("Search failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  async function handleCoverLetter() {
    if (!selected || !profile) return;
    setLoadingCL(true);
    setCoverLetter("");
    try {
      const { content } = await generateCoverLetter(selected.job, profile);
      setCoverLetter(content);
    } finally {
      setLoadingCL(false);
    }
  }

  async function handleInterviewPrep() {
    if (!selected || !profile) return;
    setLoadingPrep(true);
    setInterviewPrep(null);
    try {
      const data = await generateInterviewPrep(selected.job, profile) as Record<string, string[]>;
      setInterviewPrep(data);
    } finally {
      setLoadingPrep(false);
    }
  }

  async function handleSave() {
    if (!selected || !profile) return;
    const key = `${selected.job.title}|${selected.job.company}`;
    if (saved.has(key)) return;
    await saveApplication({
      user_id: "demo-user",
      job: selected.job,
      status: "saved",
      match_score: selected.score,
      cover_letter: coverLetter || null,
    });
    setSaved((prev) => new Set([...prev, key]));
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-96 shrink-0 flex flex-col border-r border-slate-800 bg-slate-950/50 backdrop-blur-sm">
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={search}
              disabled={loading || !profile}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm"
            >
              {loading ? "Searching..." : jobs.length > 0 ? "↻ Search Again" : "Find Jobs for Me"}
            </button>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={remoteOnly}
              onChange={(e) => setRemoteOnly(e.target.checked)}
              className="rounded"
            />
            Remote only
          </label>
          {jobs.length > 0 && !loading && (
            <p className="text-xs text-slate-600 mt-2">{jobs.length} jobs cached — click ↻ to refresh</p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="p-4 space-y-3">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="h-24 bg-slate-900 rounded-xl animate-pulse" />
              ))}
            </div>
          )}

          {!loading && jobs.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-600 text-sm">
              <p className="text-3xl mb-2">🔍</p>
              <p>Click "Find Jobs for Me" to start</p>
            </div>
          )}

          {jobs.map((match, i) => {
            const key = `${match.job.title}|${match.job.company}`;
            return (
              <button
                key={i}
                onClick={() => { setSelected(match); setCoverLetter(""); setInterviewPrep(null); }}
                className={cn(
                  "w-full text-left p-4 border-b border-slate-800/50 hover:bg-slate-900 transition-colors",
                  selected?.job.url === match.job.url && "bg-slate-900 border-l-2 border-l-indigo-500"
                )}
              >
                <div className="flex items-start justify-between mb-1">
                  <p className="text-slate-200 font-medium text-sm leading-snug pr-2">{match.job.title}</p>
                  <span className={cn("text-xs font-bold shrink-0", scoreColor(match.score))}>
                    {match.score}%
                  </span>
                </div>
                <p className="text-slate-500 text-xs">{match.job.company}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-slate-600">{match.job.source}</span>
                  {match.job.is_remote && (
                    <span className="text-xs bg-green-500/15 text-green-400 px-1.5 py-0.5 rounded">Remote</span>
                  )}
                  {saved.has(key) && (
                    <span className="text-xs text-indigo-400">✓ Saved</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main — job detail */}
      <main className="flex-1 overflow-y-auto bg-transparent">
        {!selected ? (
          <div className="flex items-center justify-center h-full text-slate-600">
            <p>Select a job to view details</p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto p-6">
            <div className="mb-6">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h2 className="text-2xl font-bold text-white">{selected.job.title}</h2>
                  <p className="text-slate-400">{selected.job.company} · {selected.job.location}</p>
                </div>
                <div className={cn("text-center px-4 py-2 rounded-xl border", scoreBg(selected.score))}>
                  <p className={cn("text-2xl font-bold", scoreColor(selected.score))}>{selected.score}%</p>
                  <p className="text-xs text-slate-500">match</p>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap mt-3">
                <a
                  href={selected.job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Apply →
                </a>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-colors"
                >
                  {saved.has(`${selected.job.title}|${selected.job.company}`) ? "✓ Saved" : "Save"}
                </button>
                <button
                  onClick={handleCoverLetter}
                  disabled={loadingCL}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {loadingCL ? "Writing..." : "Cover Letter"}
                </button>
                <button
                  onClick={handleInterviewPrep}
                  disabled={loadingPrep}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {loadingPrep ? "Generating..." : "Interview Prep"}
                </button>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-4">
              <h3 className="text-xs uppercase text-slate-500 font-semibold tracking-wider mb-3">Match Analysis</h3>
              <p className="text-slate-300 text-sm mb-4">{selected.summary}</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-green-400 font-medium mb-2">✓ Matched Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.skill_match.matched.map((s) => (
                      <span key={s} className="px-2 py-0.5 bg-green-500/15 text-green-400 text-xs rounded">{s}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-red-400 font-medium mb-2">✗ Missing Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.skill_match.missing.map((s) => (
                      <span key={s} className="px-2 py-0.5 bg-red-500/15 text-red-400 text-xs rounded">{s}</span>
                    ))}
                    {selected.skill_match.missing.length === 0 && (
                      <span className="text-slate-500 text-xs">None — great fit!</span>
                    )}
                  </div>
                </div>
              </div>
              {selected.salary_estimate && (
                <p className="mt-3 text-sm text-slate-400">
                  💰 Estimated: <span className="text-slate-200">{selected.salary_estimate}</span>
                </p>
              )}
            </div>

            {coverLetter && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs uppercase text-slate-500 font-semibold tracking-wider">Cover Letter</h3>
                  <button onClick={() => navigator.clipboard.writeText(coverLetter)} className="text-xs text-indigo-400 hover:text-indigo-300">
                    Copy
                  </button>
                </div>
                <p className="text-slate-300 text-sm whitespace-pre-wrap leading-relaxed">{coverLetter}</p>
              </div>
            )}

            {interviewPrep && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-4">
                <h3 className="text-xs uppercase text-slate-500 font-semibold tracking-wider mb-4">Interview Prep</h3>
                {Object.entries(interviewPrep).map(([section, questions]) => (
                  <div key={section} className="mb-4">
                    <p className="text-xs text-indigo-400 font-semibold uppercase mb-2 capitalize">
                      {section.replace("_", " ")}
                    </p>
                    <ul className="space-y-1.5">
                      {(questions as string[]).map((q, i) => (
                        <li key={i} className="text-slate-300 text-sm flex gap-2">
                          <span className="text-slate-600 shrink-0">{i + 1}.</span>
                          {q}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-xs uppercase text-slate-500 font-semibold tracking-wider mb-3">Job Description</h3>
              <div
                className="text-slate-300 text-sm leading-relaxed prose prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: selected.job.description }}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
