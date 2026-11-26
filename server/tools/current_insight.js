import { tool } from "langchain";
import * as z from "zod";

export function getMarketInsightsData(skill = "AI/ML") {
  const normalized = String(skill || "AI/ML").toLowerCase();

  if (
    normalized.includes("sde") ||
    normalized.includes("software") ||
    normalized.includes("full stack") ||
    normalized.includes("fullstack") ||
    normalized.includes("backend") ||
    normalized.includes("frontend") ||
    normalized.includes("react") ||
    normalized.includes("node")
  ) {
    return {
      domain: skill,
      skills: [
        "TypeScript",
        "React / Next.js",
        "Node.js",
        "Python / Go",
        "PostgreSQL",
        "Docker & Kubernetes",
        "System Design",
        "CI/CD & Cloud (AWS/GCP)",
      ],
      insights: [
        {
          title: "AI-Augmented Software Engineering",
          summary:
            "Companies expect SDEs to integrate LLM APIs, RAG pipelines, and AI coding workflows alongside core backend and frontend engineering.",
        },
        {
          title: "Full-Stack TypeScript & Distributed Systems",
          summary:
            "Strong demand persists for TypeScript end-to-end stacks paired with scalable API design, caching, and relational databases.",
        },
        {
          title: "Cloud-Native Reliability & Observability",
          summary:
            "Production readiness—containers, automated testing, telemetry, and latency optimization—distinguishes top candidates.",
        },
        {
          title: "Compensation & Hiring Focus",
          summary:
            "Product-focused teams favor engineers who combine solid CS fundamentals (DSA, system design) with shipped full-stack projects.",
        },
      ],
    };
  }

  return {
    domain: skill,
    skills: [
      "Python",
      "PyTorch / TensorFlow",
      "LLMs & RAG",
      "Agentic Workflows",
      "MLOps & Docker",
      "FastAPI",
      "SQL & Vector Databases",
      "Model Evaluation",
    ],
    insights: [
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
    ],
  };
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
