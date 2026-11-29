import { createAgent, toolStrategy } from "langchain";
import { ChatGoogle } from "@langchain/google/node";
import dotenv from "dotenv";
import current_market_insight from "../tools/current_insight.js";
import job_search from "../tools/job_search.js";
import express from "express";
import {
  SYSTEM_INSTRUCTION,
  DUMMY_OUTPUT,
  responseFormat,
} from "../utils/constant.js";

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

router.post("/", async (req, res) => {
  // console.log("Hitt.......!", req?.body);
  const hystrory = req.body.messages;

  try {
    // res.setHeader("Content-Type", "text/event-stream");
    // res.setHeader("Cache-Control", "no-cache, no-transform");
    // res.setHeader("Connection", "keep-alive");

    const response = await agent.invoke(
      {
        messages: hystrory.slice(-3) || [
          {
            role: "user",
            content: req.body.query || "Who is you ?",
          },
        ],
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

router.get("/", async (req, res) => {
  const response = await agent.invoke(
    {
      messages: [
        {
          role: "user",
          content: "current market and releted jobs ?",
        },
      ],
    },
    { recursionLimit: 15 },
  );

  // console.log(response?.structuredResponse);
  res.send(response);
});

export default router;
