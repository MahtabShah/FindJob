import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import express from "express";
import dotenv from "dotenv";
import job_search from "../tools/job_search.js";
import current_market_insight from "../tools/current_insight.js";
import { createAgent } from "langchain";
import { z } from "zod";
dotenv.config();

const router = express.Router();
const { GEMINI_API_KEY, MODEL_NAME } = process.env;

const system_prompt = `You are a Career Mapping assistant that helps students understand skill demand and find matching job opportunities.

You have access to these tools:
- current_market_insight: Search for industry demand, salary insights, and career trends
- job_search: Find actual job listings requiring specific skills

Help the student by researching the skill they ask about and finding relevant opportunities.

Present results in a clean, readable format with clear sections and proper spacing. Include all job details with apply links. Don't use markdown format. 

STRICT: while returning structured reponse:
Return ONLY valid JSON.
Do not add explanations.
Do not add markdown.
Do not add prefixes such as "Returning structured response:".`;

const AgentResponseSchema = z.object({
  response: z.array(
    z.object({
      type: z.enum(["text", "marketInsights", "jobs"]),

      content: z.union([
        z.string(),

        z.array(
          z.object({
            title: z.string(),
            summary: z.string(),
          }),
        ),

        z.array(
          z.object({
            role: z.string(),
            company: z.string(),
            applyLink: z.string(),
          }),
        ),
      ]),
    }),
  ),
});

const model = new ChatGoogleGenerativeAI({
  model: MODEL_NAME,
  apiKey: GEMINI_API_KEY,
});

const agent = new createAgent({
  model: model,
  tools: [job_search, current_market_insight],
  systemPrompt: system_prompt,
  responseFormat: AgentResponseSchema,
});

router.get("/", async (req, res) => {
  const userPrompt =
    "Give me some current market insight and some jobs for AI/ML";
  const result = await agent.invoke({
    messages: [{ role: "user", content: userPrompt }],
  });

  // Extract only the final AI message text
  const lastMessage = result.messages[result.messages.length - 1];
  const finalOutput = Array.isArray(lastMessage.content)
    ? lastMessage.content.map((c) => c.text).join("")
    : lastMessage.content;

  console.log(finalOutput);

  res.json({ data: finalOutput });
});

router.post("/", async (req, res) => {
  const { role, prompt } = req.body;
  console.log("Hitting ..... post!", role, prompt);

  const userPrompt =
    "Give me some current market insight and some jobs for AI/ML";
  const result = await agent.invoke({
    messages: [{ role: "user", content: userPrompt }],
  });

  // Extract only the final AI message text
  const lastMessage = result.messages[result.messages.length - 1];
  const finalOutput = Array.isArray(lastMessage.content)
    ? lastMessage.content.map((c) => c.text).join("")
    : lastMessage.content;

  console.log(finalOutput);

  res.json(finalOutput);
});

export default router;
