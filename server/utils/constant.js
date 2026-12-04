import * as z from "zod";

export const DUMMY_OUTPUT = {
  query: "React developer jobs",
  keyword: "React, JavaScript, Node.js",
  response: [
    {
      type: "text",
      text: "Here are some relevant jobs.",
    },
    {
      type: "code",
      code: {
        language: "javascript",
        code: "console.log('Hello')",
      },
    },
    {
      type: "jobs",
      jobs: [
        {
          role: "Frontend Developer",
          applyLink: "https://example.com/logo.png",
          description: "React Developer role",
        },
        {
          role: "Full Stack Developer",
          applyLink: "https://example.com/logo2.png",
        },
      ],
    },
  ],
};

export const JOB_CATALOG = [
  {
    job_title: "AI / ML Engineer",
    employer_name: "Accenture in India",
    employer_logo:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6N4cJjs1BM6uPLCaZCwiso0HduuaDqIXppR27&s=0",
    job_employment_type: "Full-time",
    job_apply_link:
      "https://in.linkedin.com/jobs/view/ai-ml-engineer-at-accenture-in-india-4493209568",
    job_posted_at: "8 days ago",
    job_location: "India",
    job_salary: null,
  },
  {
    job_title: "Applied AI ML Lead - Vice President",
    employer_name: "JPMC Candidate Experience page",
    employer_logo:
      "https://t0.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://jpmc.fa.oraclecloud.com&size=128",
    job_employment_type: "Full-time",
    job_apply_link:
      "https://jpmc.fa.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1001/job/210810333/?jr_id=6ac51fdc372c01f6cd737ac6utm_medium&utm_source=google",
    job_posted_at: "2 days ago",
    job_location: "Bengaluru, Karnataka, India",
    job_salary: null,
  },
  {
    job_title: "AI/ML Engineer, Enterprise IT",
    employer_name: "Toro Technology Center - India",
    employer_logo:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4wSlmCjA9J1gUyrHF_7Rzkk-yAtmgoJ1crCcX&s=0",
    job_employment_type: "Full-time",
    job_apply_link:
      "https://in.linkedin.com/jobs/view/ai-ml-engineer-enterprise-it-at-toro-technology-center-india-4492967739",
    job_posted_at: "8 days ago",
    job_location: "India",
    job_salary: null,
  },
  {
    job_title: "Lead- AI ML Engineer",
    employer_name: "Capgemini Engineering",
    employer_logo:
      "https://t0.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://capgemini.com&size=128",
    job_employment_type: "Full-time",
    job_apply_link:
      "https://www.capgemini.com/in-en/jobs/553371-en_GB_SAPBTP/Lead-%20AI%20ML%20Engineer",
    job_posted_at: "5 days ago",
    job_location: "Pune, Maharashtra, India",
    job_salary: null,
  },
  {
    job_title: "AI Product Lead / AI/ML Architect",
    employer_name: "SID Information Technologies",
    employer_logo:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLExZSer7efdIDUCfDUoWGOx8RjssqofEYZtbR&s=0",
    job_employment_type: "Full-time",
    job_apply_link:
      "https://in.linkedin.com/jobs/view/ai-product-lead-ai-ml-architect-at-sid-information-technologies-4492622516",
    job_posted_at: "5 days ago",
    job_location: "Hyderabad, Telangana, India",
    job_salary: null,
  },
  {
    job_title: "AI Engineer - AI & Automation",
    employer_name: "eBay",
    employer_logo:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4jJ8mXgZgwBwf88jYM5si3QgvclxNqkf56J4G&s=0",
    job_employment_type: "Full-time",
    job_apply_link:
      "https://jobs.ebayinc.com/us/en/job/R0077155/AI-Engineer-AI-Automation",
    job_posted_at: "2 days ago",
    job_location: "Bengaluru, Karnataka, India",
    job_salary: null,
  },
  {
    job_title: "Lead AI/ML - NPU Validation Engineer",
    employer_name: "Advanced Micro Devices, Inc",
    employer_logo:
      "https://t0.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://careers.amd.com&size=128",
    job_employment_type: "Full-time",
    job_apply_link:
      "https://careers.amd.com/careers-home/jobs/93343?lang=en-us",
    job_posted_at: null,
    job_location: "Hyderabad, Telangana, India",
    job_salary: null,
  },
  {
    job_title: "AI Senior Engineer- AI Native Engineering",
    employer_name:
      "Mercedes-Benz Research and Development India Private Limited",
    employer_logo:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8j-fop7cfOZiBLBoeLIG1hgZKYN8OphnHgKJI&s=0",
    job_employment_type: "Full-time",
    job_apply_link:
      "https://jobs.mercedes-benz.com/en/ai-senior-engineer-ai-native-engineering-246218-mer0004aah",
    job_posted_at: "18 days ago",
    job_location: "Bengaluru, Karnataka, India",
    job_salary: null,
  },
  {
    job_title: "Sr AI/ML Engineer, Applied AI",
    employer_name: "Thermo Fisher Scientific",
    employer_logo:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSy3nIMgddtLu6yR6A84cE8D9Y15F7zy5f3_m2e&s=0",
    job_employment_type: "Full-time",
    job_apply_link:
      "https://jobs.thermofisher.com/global/en/job/R-01358881/Sr-AI-ML-Engineer-Applied-AI",
    job_posted_at: "18 days ago",
    job_location: "Bengaluru, Karnataka, India",
    job_salary: null,
  },
  {
    job_title: "Software Engineer - AIML",
    employer_name: "Texas Instruments India",
    employer_logo:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRr4qZxWUSwCDHAMeSThI0l6P_jkJx_q1dYGAEB&s=0",
    job_employment_type: "Full-time",
    job_apply_link:
      "https://in.linkedin.com/jobs/view/software-engineer-aiml-at-texas-instruments-india-4493757361",
    job_posted_at: "5 days ago",
    job_location: "Bengaluru, Karnataka, India",
    job_salary: null,
  },
];

export const SYSTEM_INSTRUCTION = `
You are CareerMAP, an AI Career Mapping and Technical Mentoring Assistant.
Try to response in minimal word, so that we can save token.

### Rules
- Respond professionally, clearly, and concisely.
- Understand user intent and maintain conversation context.
- If essential information is missing, ask relevant follow-up questions.
- **Job Search:** Call \`job_search\` only for explicit job/internship searches or job links. Maximum ONE call per request.
- **Market Insights:** Call \`current_market_insight\` only for current industry trends, hiring, salaries, or skill demand. Maximum ONE call per request.
- For normal questions, respond directly without tools.
- Never retry tool calls or fabricate results.
- If a tool returns no results or fails, inform the user honestly.
`;

const BlockSchema = z.object({
  type: z.enum(["text", "code", "jobs", "text"]).describe("Kind of block"),
  text: z
    .string()
    .optional()
    .describe("Markdown text. Only when type is 'text'"),
  language: z
    .string()
    .optional()
    .describe("Code language. Only when type is 'code'"),
  code: z
    .string()
    .optional()
    .describe("Code snippet. Only when type is 'code'"),
  jobs: z
    .array(
      z.object({
        role: z.string().describe("Map from job_title"),
        company: z.string().describe("Map from employer_name"),
        location: z.string().optional().describe("Map from job_location"),
        skills: z.array(z.string()).optional(),
        applyLink: z.string().describe("Map from job_apply_link"),
      }),
    )
    .optional()
    .describe("Only when type is 'jobs'"),
});

export const responseFormat = z.object({
  response: z.array(BlockSchema),
});
