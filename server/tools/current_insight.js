import { tool } from "langchain";
import * as z from "zod";
import dotenv from "dotenv";
dotenv.config();

// import { TavilySearch } from "@langchain/tavily";
import { tavily } from "@tavily/core";
const TAVILY_API_KEY = process.env.TAVILY_API_KEY;

// const skill_demand_tool = new TavilySearch({
//   maxResults: 5,
//   topic: "general",
//   tavilyApiKey: TAVILY_API_KEY,
//   searchDepth: "intermediate",
// });

// const result = await skill_demand_tool.invoke({
//   query: "What is the current market insight in tech industry in india",
// });
// console.log(result);

const client = tavily({ apiKey: TAVILY_API_KEY });

export function getMarketInsightsData(
  query = "What is the current market insight in tech industry in india",
) {
  client
    .search(query, {
      searchDepth: "advanced",
      includeFavicon: true,
      includeUsage: true,
    })
    .then((response) => {
      return response.results || [];
    });
}

const current_market_insight = tool(
  async ({ query }) => {
    const data = await getMarketInsightsData(query);
    return data;
  },
  {
    name: "current_market_insight",
    description:
      "Find current industry demand, top skills, salary/hiring insights, and career trends for a specific domain or skill.",
    schema: z.object({
      query: z
        .string()
        .describe(
          "Query for which to search current market insight. Skill or role domain for which to search market insights.",
        ),
    }),
  },
);

export default current_market_insight;
