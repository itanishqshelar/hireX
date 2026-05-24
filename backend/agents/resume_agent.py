import fitz  # PyMuPDF
import docx
from pathlib import Path
from backend.services.gemini import generate_json
from backend.models.schemas import CandidateProfile


async def extract_text(file_bytes: bytes, filename: str) -> str:
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        return "\n".join(page.get_text() for page in doc)
    elif ext in (".docx", ".doc"):
        import io
        doc = docx.Document(io.BytesIO(file_bytes))
        return "\n".join(p.text for p in doc.paragraphs)
    raise ValueError(f"Unsupported file type: {ext}")


async def parse_resume(file_bytes: bytes, filename: str) -> CandidateProfile:
    text = await extract_text(file_bytes, filename)
    text = text[:4000]  # cap tokens — free tier limit

    prompt = f"""
You are a resume parser. Extract structured information from this resume text.

Resume:
{text}

Return a JSON object with these exact keys:
{{
  "skills": ["list of technical and soft skills"],
  "experience_years": <number, estimate total years>,
  "education": ["degree and institution strings"],
  "projects": ["brief project descriptions"],
  "preferred_roles": ["2-4 job titles this person is suited for"],
  "keywords": ["important ATS keywords from the resume"],
  "summary": "2-3 sentence professional summary"
}}
"""
    data = await generate_json(prompt)
    return CandidateProfile(**data)


async def get_ats_score(profile: CandidateProfile, job_description: str) -> dict:
    prompt = f"""
Analyze how well this candidate profile matches the job description for ATS scoring.

Candidate skills: {profile.skills}
Candidate experience: {profile.experience_years} years
Candidate keywords: {profile.keywords}

Job Description:
{job_description}

Return JSON:
{{
  "ats_score": <integer 0-100>,
  "suggestions": ["actionable improvement tips"],
  "missing_keywords": ["keywords in JD not in resume"]
}}
"""
    return await generate_json(prompt)
