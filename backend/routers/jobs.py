from fastapi import APIRouter, HTTPException
from backend.agents.search_agent import search_jobs
from backend.agents.ranking_agent import rank_jobs
from backend.agents.opportunity_agent import discover_opportunities, generate_interview_prep
from backend.models.schemas import (
    JobSearchRequest, JobMatch, CandidateProfile, Job,
    InterviewPrepRequest, InterviewPrepResponse,
)

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.post("/search", response_model=list[JobMatch])
async def search_and_rank(request: JobSearchRequest):
    jobs = await search_jobs(request.profile, request.filters)
    return await rank_jobs(jobs, request.profile)


@router.post("/match", response_model=JobMatch)
async def match_single_job(job: Job, profile: CandidateProfile):
    results = await rank_jobs([job], profile)
    if not results:
        raise HTTPException(500, "Ranking failed")
    return results[0]


@router.post("/opportunities")
async def get_opportunities(profile: CandidateProfile):
    return await discover_opportunities(profile)


@router.post("/interview-prep", response_model=InterviewPrepResponse)
async def interview_prep(request: InterviewPrepRequest):
    data = await generate_interview_prep(
        request.job.title, request.job.description, request.profile
    )
    return InterviewPrepResponse(**data)
