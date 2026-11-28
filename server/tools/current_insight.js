import { tool } from "langchain";
import * as z from "zod";

export function getMarketInsightsData(skill = "AI/ML") {
  return [
    {
      title: "Operationalization and MLOps",
      summary:
        "Teams are prioritizing production deployment, model monitoring, data governance, latency optimization, and cost control over basic prototyping.",
    },
    {
      title: "Domain-Specific AI Solutions",
      summary:
        "Healthcare, fintech, automotive, and enterprise SaaS firms seek engineers who pair ML depth with domain data compliance and evaluation.",
    },
    {
      title: "Rise of Agentic AI and Multimodality",
      summary:
        "Demand is surging for engineers building multi-step tool-using agents, RAG pipelines, and multimodal systems across text, audio, image, and PDF.",
    },
    {
      title: "Talent Demand & Skill Premium",
      summary:
        "While entry-level competition is strong, candidates demonstrating shipped AI projects, evaluation rigor, and deployment skills command strong offers.",
    },
  ];
}

const current_market_insight = tool(
  ({ skill }) => {
    const data = getMarketInsightsData(skill);
    return JSON.stringify(data, null, 2);
  },
  {
    name: "current_market_insight",
    description:
      "Find current industry demand, top skills, salary/hiring insights, and career trends for a specific domain or skill.",
    schema: z.object({
      skill: z
        .string()
        .describe("Skill or role domain for which to search market insights"),
    }),
  },
);

export default current_market_insight;
