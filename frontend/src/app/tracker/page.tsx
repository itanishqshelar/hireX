"use client";

import { useEffect, useState } from "react";
import { Application, ApplicationStatus } from "@/lib/types";
import { getApplications, updateApplicationStatus, deleteApplication } from "@/lib/api";

const COLUMNS: { status: ApplicationStatus; label: string; color: string }[] = [
  { status: "saved",     label: "Saved",     color: "border-slate-600" },
  { status: "applied",   label: "Applied",   color: "border-blue-500"  },
  { status: "interview", label: "Interview", color: "border-yellow-500"},
  { status: "rejected",  label: "Rejected",  color: "border-red-500"   },
  { status: "offer",     label: "Offer 🎉",  color: "border-green-500" },
];

export default function TrackerPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getApplications("demo-user")
      .then((d) => setApps(d as Application[]))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function move(app: Application, status: ApplicationStatus) {
    if (!app.id) return;
    await updateApplicationStatus(app.id, status);
    setApps((prev) => prev.map((a) => a.id === app.id ? { ...a, status } : a));
  }

  async function remove(app: Application) {
    if (!app.id) return;
    await deleteApplication(app.id);
    setApps((prev) => prev.filter((a) => a.id !== app.id));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="p-6 overflow-x-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Application Tracker</h1>
        <p className="text-slate-400 text-sm mt-1">{apps.length} applications tracked</p>
      </div>

      {apps.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-slate-600">
          <p className="text-4xl mb-3">📋</p>
          <p className="font-medium">No applications yet</p>
          <p className="text-sm mt-1">Save jobs from the Jobs page to track them here</p>
        </div>
      ) : (
        <div className="flex gap-4 min-w-max">
          {COLUMNS.map(({ status, label, color }) => {
            const column = apps.filter((a) => a.status === status);
            return (
              <div key={status} className="w-72 flex flex-col">
                <div className={`border-t-2 ${color} bg-slate-900 rounded-xl p-3 mb-3`}>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300 font-semibold text-sm">{label}</span>
                    <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
                      {column.length}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {column.map((app, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                      <p className="text-slate-200 font-medium text-sm">{app.job.title}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{app.job.company}</p>
                      {app.match_score != null && (
                        <p className="text-xs text-indigo-400 mt-1">{app.match_score}% match</p>
                      )}

                      <div className="flex gap-1.5 mt-3 flex-wrap">
                        {COLUMNS.filter((c) => c.status !== status).map((c) => (
                          <button
                            key={c.status}
                            onClick={() => move(app, c.status)}
                            className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded transition-colors"
                          >
                            → {c.label}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => remove(app)}
                        className="mt-2 text-xs text-red-500/60 hover:text-red-400 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
