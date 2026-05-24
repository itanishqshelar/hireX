import { Job, JobMatch, Application, CandidateProfile } from "./types";

const dummyProfile: CandidateProfile = {
  skills: ["React", "TypeScript", "Node.js", "Python", "GraphQL", "Docker"],
  experience_years: 5,
  education: ["Bachelor's Degree in Computer Science"],
  projects: ["HireX Frontend Migration", "E-Commerce Dashboard"],
  preferred_roles: ["Frontend Engineer", "Full Stack Developer"],
  keywords: ["Frontend", "React", "Next.js"],
  summary: "Experienced Full Stack Engineer passionate about building seamless user experiences. Specializes in modern frontend frameworks and scalable backend architecture."
};

const dummyJob1: Job = {
  id: "job-1",
  title: "Senior Frontend Engineer",
  company: "TechNova Solutions",
  location: "Bangalore, India (Remote)",
  description: "We are looking for a Senior Frontend Engineer to lead our frontend architecture using React, Next.js, and TypeScript. You will be responsible for defining the standard of how we build frontend systems.",
  url: "https://linkedin.com/jobs/view/mock1",
  source: "LinkedIn",
  salary_range: "₹25,00,000 - ₹35,00,000",
  is_remote: true,
  posted_at: "2026-05-20T10:00:00Z"
};

const dummyJob2: Job = {
  id: "job-2",
  title: "Full Stack Developer",
  company: "Global Scale Corp",
  location: "Mumbai, India",
  description: "Join our core team. We use Node.js, React, and Python for data analytics. Great benefits and flexible culture.",
  url: "https://naukri.com/job/mock2",
  source: "Naukri",
  salary_range: "₹18,00,000 - ₹24,00,000",
  is_remote: false,
  posted_at: "2026-05-22T08:00:00Z"
};

const dummyJob3: Job = {
  id: "job-3",
  title: "React / Next.js Developer",
  company: "Innovate AI",
  location: "Pune, India (Hybrid)",
  description: "We're hiring a developer to build AI-driven interfaces. Must have strong Next.js and TypeScript skills.",
  url: "https://instahyre.com/job/mock3",
  source: "Instahyre",
  salary_range: "₹15,00,000 - ₹20,00,000",
  is_remote: false,
  posted_at: "2026-05-23T09:00:00Z"
};

const dummyJob4: Job = {
  id: "job-4",
  title: "Lead Software Engineer",
  company: "FinTech Frontiers",
  location: "Gurgaon, India (Remote)",
  description: "Lead a team of 5 frontend developers building scalable financial dashboard applications.",
  url: "https://wellfound.com/jobs/mock4",
  source: "Wellfound",
  salary_range: "₹35,00,000 - ₹45,00,000",
  is_remote: true,
  posted_at: "2026-05-24T10:00:00Z"
};

const dummyJobMatch1: JobMatch = {
  job: dummyJob1,
  score: 92,
  skill_match: { matched: ["React", "TypeScript"], missing: ["AWS"] },
  experience_match: true,
  role_match: true,
  summary: "Your extensive background in React and Next.js makes you perfectly suited for this senior role.",
  salary_estimate: "₹30,00,000"
};

const dummyJobMatch2: JobMatch = {
  job: dummyJob2,
  score: 85,
  skill_match: { matched: ["Node.js", "React", "Python"], missing: ["Kubernetes"] },
  experience_match: true,
  role_match: true,
  summary: "Great full stack fit, leveraging both your Node.js and Python experience.",
  salary_estimate: "₹20,00,000"
};

const dummyJobMatch3: JobMatch = {
  job: dummyJob3,
  score: 88,
  skill_match: { matched: ["React", "TypeScript", "Next.js"], missing: [] },
  experience_match: true,
  role_match: true,
  summary: "Excellent match for your exact Next.js and TypeScript skillset.",
  salary_estimate: "₹18,00,000"
};

const dummyJobMatch4: JobMatch = {
  job: dummyJob4,
  score: 75,
  skill_match: { matched: ["React", "Docker"], missing: ["Leadership Experience"] },
  experience_match: false,
  role_match: false,
  summary: "A bit of a stretch role, but your core technical skills align well with their stack.",
  salary_estimate: "₹40,00,000"
};

const dummyApplications: Application[] = [
  { id: "app-1", user_id: "user-1", job: dummyJob1, status: "interview", match_score: 92, created_at: "2026-05-23T12:00:00Z" },
  { id: "app-2", user_id: "user-1", job: dummyJob2, status: "applied", match_score: 85, created_at: "2026-05-24T09:00:00Z" }
];

export async function uploadResume(file: File): Promise<CandidateProfile> {
  return new Promise(resolve => setTimeout(() => resolve(dummyProfile), 1500));
}

export async function searchJobs(profile: object, filters?: object): Promise<JobMatch[]> {
  return new Promise(resolve => setTimeout(() => resolve([dummyJobMatch1, dummyJobMatch2, dummyJobMatch3, dummyJobMatch4]), 1000));
}

export async function getOpportunities(profile: object): Promise<JobMatch[]> {
  return new Promise(resolve => setTimeout(() => resolve([dummyJobMatch1, dummyJobMatch2, dummyJobMatch3, dummyJobMatch4]), 1000));
}

export async function generateCoverLetter(job: object, profile: object, tone = "professional"): Promise<{content: string}> {
  return new Promise(resolve => setTimeout(() => resolve({
    content: "Dear Hiring Manager,\n\nI am writing to express my strong interest in this position. With over 5 years of experience in modern web development technologies including React, TypeScript, and Node.js, I believe I am well-equipped to contribute to your team.\n\nThank you for your consideration.\n\nSincerely,\nCandidate"
  }), 1000));
}

export async function generateInterviewPrep(job: object, profile: object): Promise<any> {
  return new Promise(resolve => setTimeout(() => resolve({
    questions: [
      "How do you handle state management in large React applications?",
      "Can you describe a time you optimized the performance of a web application?",
      "How do you ensure accessibility in your front-end components?"
    ],
    tips: [
      "Review SSR vs CSR concepts.",
      "Be prepared to talk about your recent frontend migration project."
    ]
  }), 1000));
}

export async function getApplications(userId: string): Promise<Application[]> {
  return new Promise(resolve => setTimeout(() => resolve(dummyApplications), 500));
}

export async function saveApplication(data: object): Promise<{id: string}> {
  return new Promise(resolve => setTimeout(() => resolve({ id: "new-app-id" }), 500));
}

export async function updateApplicationStatus(id: string, status: string): Promise<boolean> {
  return new Promise(resolve => setTimeout(() => resolve(true), 500));
}

export async function deleteApplication(id: string): Promise<boolean> {
  return new Promise(resolve => setTimeout(() => resolve(true), 500));
}