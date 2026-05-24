from pydantic import BaseModel
from typing import Optional
from enum import Enum


class ApplicationStatus(str, Enum):
    saved = "saved"
    applied = "applied"
    interview = "interview"
    rejected = "rejected"
    offer = "offer"


class CandidateProfile(BaseModel):
    skills: list[str]
    experience_years: float
    education: list[str]
    projects: list[str]
    preferred_roles: list[str]
    keywords: list[str]
    summary: str


class Job(BaseModel):
    id: Optional[str] = None
    title: str
    company: str
    location: str
    description: str
    url: str
    source: str
    salary_range: Optional[str] = None
    is_remote: bool = False
    posted_at: Optional[str] = None


class SkillMatch(BaseModel):
    matched: list[str]
    missing: list[str]


class JobMatch(BaseModel):
    job: Job
    score: int
    skill_match: SkillMatch
    experience_match: bool
    role_match: bool
    summary: str
    salary_estimate: Optional[str] = None


class JobSearchRequest(BaseModel):
    profile: CandidateProfile
    filters: Optional[dict] = None


class CoverLetterRequest(BaseModel):
    job: Job
    profile: CandidateProfile
    tone: Optional[str] = "professional"


class CoverLetterResponse(BaseModel):
    content: str


class InterviewPrepRequest(BaseModel):
    job: Job
    profile: CandidateProfile


class InterviewPrepResponse(BaseModel):
    technical: list[str]
    behavioral: list[str]
    dsa: list[str]
    company_specific: list[str]


class Application(BaseModel):
    id: Optional[str] = None
    user_id: str
    job: Job
    status: ApplicationStatus = ApplicationStatus.saved
    match_score: Optional[int] = None
    cover_letter: Optional[str] = None
    notes: Optional[str] = None
    created_at: Optional[str] = None


class ResumeImprovementResponse(BaseModel):
    ats_score: int
    suggestions: list[str]
    missing_keywords: list[str]
