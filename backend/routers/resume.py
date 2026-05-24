from fastapi import APIRouter, UploadFile, File, HTTPException
from backend.agents.resume_agent import parse_resume, get_ats_score
from backend.models.schemas import CandidateProfile, ResumeImprovementResponse

router = APIRouter(prefix="/resume", tags=["resume"])


@router.post("/upload", response_model=CandidateProfile)
async def upload_resume(file: UploadFile = File(...)):
    if not file.filename.endswith((".pdf", ".docx", ".doc")):
        raise HTTPException(400, "Only PDF and DOCX files are supported")
    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(400, "File too large (max 5MB)")
    return await parse_resume(contents, file.filename)


@router.post("/ats-score", response_model=ResumeImprovementResponse)
async def ats_score(profile: CandidateProfile, job_description: str):
    data = await get_ats_score(profile, job_description)
    return ResumeImprovementResponse(**data)
