import { tool } from "langchain";
import * as z from "zod";

const resonse = `Current Industry Insights in Tech and AI/ML:

1. Operationalization and MLOps: The primary tech trend right now is moving away from basic prototyping toward robust deployment. Companies are heavily investing in MLOps, model monitoring, data governance, and scalability to ensure that AI systems remain reliable, secure, and cost-effective in production.

2. Domain-Specific AI Solutions: General-purpose AI is rapidly commoditizing, creating a massive demand for domain-specific applications. Industries such as healthcare, automotive, finance, and enterprise SaaS are looking for engineers and researchers who understand both machine learning algorithms and specific industry data regulations.

3. Rise of Agentic AI and Multimodality: Tech leaders are shifting their focus toward agentic workflows—AI systems capable of planning and executing complex multi-step tasks autonomously—along with multimodal models that can seamlessly process text, audio, image, and video data.

4. Talent Demand: While entry-level competition is fierce, specialized roles in AI engineering, research science, and data infrastructure continue to experience a severe talent shortage, driving strong compensation trends for qualified candidates.
`;

const current_market_insight = tool(
  ({ skill }) => {
    return resonse;
  },
  {
    name: "current_market_insight",
    description: "Find current market insight for perticular domain",

    schema: z.object({
      skill: z
        .string()
        .describe("skill for which we have to search current market insight"),
    }),
  },
);

export default current_market_insight;
