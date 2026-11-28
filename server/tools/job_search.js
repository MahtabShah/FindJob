import { tool } from "langchain";
import * as z from "zod";
import fetch from "node-fetch";
import dotenv from "dotenv";
import { JOB_CATALOG } from "../utils/constant.js";
dotenv.config();

export async function searchJobsData(skill = "AI/ML") {
  const url = `https://jsearch.p.rapidapi.com/search-v2?query=${skill}%20jobs%20in%20india&num_pages=1&date_posted=all`;
  const options = {
    method: "GET",
    headers: {
      "x-rapidapi-key": process.env.RAPID_API_KEY,
      "x-rapidapi-host": "jsearch.p.rapidapi.com",
    },
  };

  try {
    const response = await fetch(url, options);
    const result = await response.text();
    const jsonResult = JSON.parse(result);

    const jobs = jsonResult["data"]["jobs"].map((job) => ({
      job_title: job.job_title ?? "Untitled Role",
      employer_name: job.employer_name ?? "Unknown Company",
      employer_logo: job.employer_logo ?? null,
      job_employment_type: job.job_employment_type ?? null,
      job_apply_link: job.job_apply_link ?? "",
      job_posted_at: job.job_posted_at ?? null,
      job_location: job.job_location ?? job.job_city ?? null,
      job_salary: job.job_salary ?? null,
    }));

    // console.log("JOBS: -----> ", jobs);
    return jobs;
  } catch (error) {
    console.error(error);
  }

  return JOB_CATALOG;
}

const job_search = tool(
  ({ skill }) => {
    return searchJobsData(skill);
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
