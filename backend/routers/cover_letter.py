from fastapi import APIRouter
from backend.models.schemas import CoverLetterRequest, CoverLetterResponse
from backend.services.gemini import generate

router = APIRouter(prefix="/cover-letter", tags=["cover-letter"])


@router.post("/generate", response_model=CoverLetterResponse)
async def generate_cover_letter(request: CoverLetterRequest):
    prompt = f"""
Write a personalized, compelling cover letter for this job application.

Candidate Profile:
- Skills: {request.profile.skills}
- Experience: {request.profile.experience_years} years
- Summary: {request.profile.summary}

Job:
- Title: {request.job.title}
- Company: {request.job.company}
- Description: {request.job.description[:1500]}

Tone: {request.tone}

Write a 3-paragraph cover letter that:
1. Opens with a strong hook referencing the specific role and company
2. Highlights 2-3 specific skills/experiences that match the job requirements
3. Closes with enthusiasm and a clear call to action

Do not use generic templates. Make it feel human and specific.
"""
    content = await generate(prompt)
    return CoverLetterResponse(content=content)
