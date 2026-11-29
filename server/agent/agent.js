import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createAgent, toolStrategy } from "langchain";
import { ChatGoogle } from "@langchain/google/node";
import current_market_insight from "../tools/current_insight.js";
import job_search from "../tools/job_search.js";
import {
  SYSTEM_INSTRUCTION,
  responseFormat,
  DUMMY_OUTPUT,
} from "../utils/constant.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

const router = express.Router();

const model = new ChatGoogle({
  model: process.env.MODEL_NAME || "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
});

const agent = new createAgent({
  model: model,
  tools: [job_search, current_market_insight],
  responseFormat: toolStrategy(responseFormat, {
    handleError: true, // feed validation errors back once instead of crashing
  }),
  systemPrompt: SYSTEM_INSTRUCTION,
});

router.get("/", async (req, res) => {
  try {
    const data = await runCareerAgent({
      prompt:
        "Give me current market insights, top skills, and matching jobs for AI/ML",
    });
    res.json({ data });
  } catch (err) {
    console.error("Agent GET error:", err);
    res.status(500).json({
      error: formatAgentError(err),
    });
  }
});

router.post("/", async (req, res) => {
  // console.log(req.body.messages[0]["attachments"]);
  // res.json(DUMMY_OUTPUT);
  // return;

  const hystrory = req?.body?.messages || [
    {
      role: "user",
      content: req.body.query || "Who is you ?",
    },
  ];

  try {
    // res.setHeader("Content-Type", "text/event-stream");
    // res.setHeader("Cache-Control", "no-cache, no-transform");
    // res.setHeader("Connection", "keep-alive");

    const response = await agent.invoke(
      {
        messages: hystrory.slice(-4),
      },
      { recursionLimit: 15 },
    );

    res.json(response?.structuredResponse);
  } catch (error) {
    console.error(error);

    if (res.headersSent) {
      res.write(
        `event: error\ndata: ${JSON.stringify({
          message: error.message,
        })}\n\n`,
      );
      res.end();
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

router.post("/chat", (req, res) => {
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt : "";
  const cleaned = prompt.replace(/\s+/g, " ").trim();
  const title = cleaned
    ? cleaned.slice(0, 48) + (cleaned.length > 48 ? "..." : "")
    : "New chat";
  res.json({ title });
});

export default router;
