import dotenv from "dotenv";
import { createAgent, toolStrategy } from "langchain";
import { ChatGoogle } from "@langchain/google/node";
import current_market_insight from "../tools/current_insight.js";
import job_search from "../tools/job_search.js";
import { SYSTEM_INSTRUCTION, responseFormat } from "../utils/constant.js";

dotenv.config();

export const model = new ChatGoogle({
  model: process.env.MODEL_NAME || "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
});

export const agent = new createAgent({
  model: model,
  tools: [job_search, current_market_insight],
  responseFormat: toolStrategy(responseFormat, {
    handleError: true, // feed validation errors back once instead of crashing
  }),
  systemPrompt: SYSTEM_INSTRUCTION,
});
