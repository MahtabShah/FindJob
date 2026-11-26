export const MODEL_OPTIONS = [
  {
    id: "my_career_map_ai",
    name: "my_career_map",
    description: "job releted reasoning",
  },
];

export const STARTER_PROMPTS = [
  {
    id: "market",
    label: "AI Job Market Insights",
    prompt:
      "Act as an AI Job Market Intelligence Agent. Use Tavily web search to analyze the current job market for AI/ML and software engineering roles. Find recent hiring trends, in-demand skills, technologies, salary trends, companies hiring, and interview requirements. Focus on fresh and reliable sources and clearly mention the date/source of important insights.",
  },

  {
    id: "jobs",
    label: "Find AI/ML Jobs",
    prompt:
      "Act as an autonomous AI Job Search Agent. Use Tavily web search to find currently open AI/ML, Machine Learning Engineer, AI Engineer, Data Scientist, and GenAI roles. Search multiple job boards and official company career pages. Return only relevant active openings and provide company name, job title, location, experience required, key skills, salary if available, job posting date if available, source, and a direct Apply link for every job. Prioritize official company career pages and recent postings.",
  },

  {
    id: "sde",
    label: "Find SDE Jobs",
    prompt:
      "Act as an AI-powered Software Engineering Job Agent. Use Tavily web search to find fresh Software Engineer, Backend Engineer, Full Stack Engineer, and SDE openings. Search current job listings across company career pages and major job platforms. Match jobs based on the user's skills and experience. For every result provide company, role, location, experience, required skills, posting date if available, and a direct Apply link. Remove expired, duplicate, or clearly irrelevant jobs.",
  },

  {
    id: "match",
    label: "Match Jobs to My Profile",
    prompt:
      "Act as an AI Job Matching Agent. Use Tavily web search to discover currently active jobs and compare them against the user's profile, skills, projects, experience, preferred roles, and eligibility. Rank the jobs from best match to weakest match. For each job explain the match score and why it fits, mention missing skills or requirements, and provide the direct Apply link. Prefer fresh postings from official company career pages.",
  },

  {
    id: "trending",
    label: "Trending Companies Hiring",
    prompt:
      "Act as a live AI hiring intelligence agent. Use Tavily web search to identify companies that are actively hiring for AI/ML, GenAI, Backend, Full Stack, and Software Engineering roles. Focus on recent hiring activity, newly posted jobs, internships, fresher opportunities, and companies showing strong hiring demand. Provide evidence/source for each insight and include direct career or Apply links wherever possible.",
  },
];
