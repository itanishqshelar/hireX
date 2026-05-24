from backend.models.schemas import CandidateProfile, Job, JobMatch, SkillMatch
from backend.services.gemini import generate_json

MAX_JOBS = 8  # batch limit for free tier


async def rank_jobs(jobs: list[Job], profile: CandidateProfile) -> list[JobMatch]:
    if not jobs:
        return []

    jobs = jobs[:MAX_JOBS]

    job_list = "\n".join(
        f"[{i}] {j.title} at {j.company} — {j.description[:300]}"
        for i, j in enumerate(jobs)
    )

    prompt = f"""
Score each job against this candidate profile.

Candidate:
- Skills: {profile.skills}
- Experience: {profile.experience_years} years
- Preferred roles: {profile.preferred_roles}

Jobs:
{job_list}

Return a JSON array with one object per job, in the same order:
[
  {{
    "score": <0-100>,
    "matched_skills": ["skills candidate has that match"],
    "missing_skills": ["skills job needs that candidate lacks"],
    "experience_match": true,
    "role_match": true,
    "summary": "one sentence match explanation",
    "salary_estimate": "e.g. $80k-100k or ₹10-15 LPA"
  }}
]
"""
    results = await generate_json(prompt)

    matches: list[JobMatch] = []
    for i, job in enumerate(jobs):
        try:
            r = results[i]
            matches.append(JobMatch(
                job=job,
                score=int(r.get("score", 50)),
                skill_match=SkillMatch(
                    matched=r.get("matched_skills", []),
                    missing=r.get("missing_skills", []),
                ),
                experience_match=bool(r.get("experience_match", True)),
                role_match=bool(r.get("role_match", True)),
                summary=r.get("summary", ""),
                salary_estimate=r.get("salary_estimate"),
            ))
        except Exception:
            continue

    return sorted(matches, key=lambda m: m.score, reverse=True)
