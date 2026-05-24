from backend.models.schemas import CandidateProfile
from backend.services.gemini import generate_json


async def discover_opportunities(profile: CandidateProfile) -> dict:
    prompt = f"""
You are a career advisor. Based on this candidate's profile, suggest opportunities
they may not have considered.

Skills: {profile.skills}
Experience: {profile.experience_years} years
Current preferred roles: {profile.preferred_roles}
Education: {profile.education}
Projects: {profile.projects}

Return JSON:
{{
  "suggested_roles": [
    {{
      "title": "role title",
      "reason": "why they qualify based on their skills",
      "skill_overlap": ["skills they already have that apply"]
    }}
  ],
  "growth_paths": ["career progression suggestions"],
  "emerging_opportunities": ["trending roles in their domain they should consider"]
}}

Suggest 4-6 roles they qualify for but may not have considered.
"""
    return await generate_json(prompt)


async def generate_interview_prep(job_title: str, job_description: str, profile: CandidateProfile) -> dict:
    prompt = f"""
Generate interview preparation questions for this candidate applying to this role.

Role: {job_title}
Job Description: {job_description[:1500]}
Candidate Skills: {profile.skills}
Experience: {profile.experience_years} years

Return JSON:
{{
  "technical": ["5 technical interview questions"],
  "behavioral": ["5 behavioral/HR questions"],
  "dsa": ["3 likely DSA/coding topics or problems"],
  "company_specific": ["3 questions about the company culture/product"]
}}
"""
    return await generate_json(prompt)
