import { tool } from "langchain";
import * as z from "zod";

const JOB_CATALOG = [
  {
    role: "Artificial Intelligence (AI) Associate (WFH & Part Time)",
    company: "Culture Mind LLC",
    location: "Remote / Atlanta, US",
    category: ["ai", "ml", "genai", "intern", "fresher"],
    skills: ["Python", "LLMs", "Prompt Engineering", "APIs"],
    applyLink:
      "https://internshala.com/job/detail/remote-part-time-artificial-intelligence-ai-associate-job-at-culture-mind-llc1795495603",
  },
  {
    role: "AI/ML Developer - AI Trainer",
    company: "DataAnnotation",
    location: "Remote",
    category: ["ai", "ml", "genai", "python"],
    skills: ["Python", "Machine Learning", "Code Review", "Evaluation"],
    applyLink: "https://www.glassdoor.com/job-listing/jv?jl=1010142209985",
  },
  {
    role: "Machine Learning Engineer - AI Trainer",
    company: "DataAnnotation",
    location: "Remote",
    category: ["ai", "ml", "data"],
    skills: ["PyTorch", "NLP", "Python", "Model Evaluation"],
    applyLink:
      "https://www.glassdoor.com/job-listing/machine-learning-engineer-ai-trainer-dataannotation-JV_IC1149627_KO0,36_KE37,51.htm?jl=1010304892703",
  },
  {
    role: "Human Data Manager, New Grad",
    company: "Bayt AI Training Jobs",
    location: "United States / Hybrid",
    category: ["ai", "ml", "data", "fresher", "grad"],
    skills: ["Data Pipelines", "AI Evaluation", "SQL", "Python"],
    applyLink:
      "https://www.bayt.com/en/usa/jobs/human-data-manager-new-grad-5492738/",
  },
  {
    role: "PhD Intern, AI Research - Datasets & Benchmarks",
    company: "Autodesk Inc.",
    location: "United States",
    category: ["ai", "ml", "research", "intern"],
    skills: ["Deep Learning", "Datasets", "Benchmarking", "PyTorch"],
    applyLink:
      "https://lazyapply.com/company/autodesk-inc/jobs/phd-intern-ai-research-datasets-benchmarks-united-states-office",
  },
  {
    role: "Senior AI/ML Engineer",
    company: "Magnus Technology Solutions",
    location: "New Paltz, NY",
    category: ["ai", "ml", "mlops", "python"],
    skills: ["MLOps", "PyTorch", "Kubernetes", "GenAI"],
    applyLink: "https://www.indeed.com/viewjob?jk=da802944e97b0bc1",
  },
  {
    role: "Software Development Engineer (SDE I) - Full Stack",
    company: "TechFlow Systems",
    location: "Remote / Hybrid",
    category: ["sde", "software", "fullstack", "react", "node", "web"],
    skills: ["TypeScript", "React", "Node.js", "PostgreSQL"],
    applyLink: "https://www.linkedin.com/jobs/software-engineer-jobs",
  },
  {
    role: "Backend Software Engineer (Node.js / Distributed Systems)",
    company: "CloudScale Labs",
    location: "Bengaluru / Remote",
    category: ["sde", "software", "backend", "node", "api"],
    skills: ["Node.js", "Express", "Docker", "System Design"],
    applyLink: "https://www.indeed.com/jobs?q=backend+software+engineer",
  },
  {
    role: "Frontend Engineer (React & TypeScript)",
    company: "BrightPath Digital",
    location: "Remote",
    category: ["sde", "software", "frontend", "react", "web"],
    skills: ["React", "TypeScript", "Tailwind CSS", "REST APIs"],
    applyLink:
      "https://www.glassdoor.com/Job/frontend-engineer-jobs-SRCH_KO0,17.htm",
  },
];

export function searchJobsData(skill = "AI/ML") {
  const q = String(skill || "AI/ML").toLowerCase();
  const matched = JOB_CATALOG.filter((job) => {
    const haystack = [
      job.role,
      job.company,
      job.location,
      ...job.category,
      ...job.skills,
    ]
      .join(" ")
      .toLowerCase();
    return q
      .split(/[\s,/]+/)
      .filter((w) => w.length > 1)
      .some((word) => haystack.includes(word));
  });

  return matched.length > 0 ? matched.slice(0, 6) : JOB_CATALOG.slice(0, 6);
}

const job_search = tool(
  ({ skill }) => {
    return JSON.stringify(searchJobsData(skill), null, 2);
  },
  {
    name: "job_search",
    description:
      "Search for job listings requiring specific skills, returning role, company, location, required skills, and apply links.",
    schema: z.object({
      skill: z
        .string()
        .describe(
          "Skill or job role to search for (e.g., AI/ML, SDE, React, Python)",
        ),
    }),
  },
);

export default job_search;
