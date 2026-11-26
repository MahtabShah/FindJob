import { tool } from "langchain";
import * as z from "zod";

const job_search = tool(
  ({ skill }) => {
    return `This is job for the skill: ${skill}
    
    Here are some current job openings related to AI/ML:

1. Artificial Intelligence (AI) Associate (WFH & Part Time)
Company: Culture Mind LLC (Atlanta, United States)
Apply Link: https://internshala.com/job/detail/remote-part-time-artificial-intelligence-ai-associate-job-at-culture-mind-llc1795495603

2. AI/ML Developer - AI Trainer
Company: DataAnnotation
Apply Link: https://www.glassdoor.com/job-listing/jv?jl=1010142209985

3. Machine Learning Engineer - AI Trainer
Company: DataAnnotation
Apply Link: https://www.glassdoor.com/job-listing/machine-learning-engineer-ai-trainer-dataannotation-JV_IC1149627_KO0,36_KE37,51.htm?jl=1010304892703

4. Human Data Manager, New Grad
Company: Bayt AI Training Jobs, by AI Training Partner
Apply Link: https://www.bayt.com/en/usa/jobs/human-data-manager-new-grad-5492738/

5. Principal Research Scientist/Engineer Huntsville I/II/III/IV/V/VI/VII
Company: Auburn University (Huntsville)
Apply Link: https://hiringcafe.com/job/principal-research-scientist-engineer-huntsville-i-ii-iii-iv-v-vi-vii-vgmw2a4fosh3ycn7

6. PhD Intern, AI Research - Datasets & Benchmarks
Company: Autodesk Inc.
Apply Link: https://lazyapply.com/company/autodesk-inc/jobs/phd-intern-ai-research-datasets-benchmarks-united-states-office

7. Senior AI/ML Engineer
Company: Magnus Technology Solutions (New Paltz)
Apply Link: https://www.indeed.com/viewjob?jk=da802944e97b0bc1

8. Senior Director, Immunology Data & AI Systems
Company: Janssen Research & Development, LLC (Spring House)
Apply Link: https://lazyapply.com/company/janssen-research-and-development-llc/jobs/senior-director-immunology-data-ai-systems-spring-house-office
`;
  },
  {
    name: "job_search",
    description:
      "Search for jobs requiring a specific skill using JSearch API from RapidAPI.",
    schema: z.object({
      skill: z
        .string()
        .describe(
          "Find relevent job for the given skill for the student, fresher to experience level",
        ),
    }),
  },
);

export default job_search;
