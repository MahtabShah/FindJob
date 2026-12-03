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

import { CURRENT_CHAT_MEMEORY } from "../agent/memoryManagement.js";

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

const CURRENT_MEMORY = new CURRENT_CHAT_MEMEORY();

router.post("/", async (req, res) => {
  const hystrory = req.body.messages;

  console.log("hystrory : ", hystrory);
  console.log("MEMORY : ", CURRENT_MEMORY.CURRENT_CHAT_MEMEORY);

  const usersCurrentQuery = hystrory.at(-1) || {
    role: "user",
    content: req.body.query || "Who is you ?",
  };

  const updated_question = [
    {
      role: "user",
      content: `This is users current chat memory: ${JSON.stringify(CURRENT_MEMORY.CURRENT_CHAT_MEMEORY)}`,
    },
    usersCurrentQuery,
  ];

  try {
    const [response, cc] = await Promise.all([
      await agent.invoke(
        {
          messages: updated_question,
        },
        { recursionLimit: 15 },
      ),

      await CURRENT_MEMORY.RECYCLE_MEMORY(hystrory.at(-2) || {}),
    ]);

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
