import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { CURRENT_CHAT_MEMEORY } from "../agent/memoryManagement.js";
import { agent } from "../agent/agent.js";
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

const router = express.Router();
const CURRENT_MEMORY = new CURRENT_CHAT_MEMEORY();

router.post("/chat", async (req, res) => {
  const { targetConvId, messages } = req.body;

  // Load the chat hystory:

  const isExist = existsSync(targetConvId + "chat.json");
  if (isExist) {
    await CURRENT_MEMORY.LOAD_CURRENT_CONVERATION(targetConvId);
  }

  // console.log(targetConvId);
  // console.log(CURRENT_MEMORY.CURRENT_CHAT_MEMEORY);

  const updated_question = [
    {
      role: "system",
      content: `This is users current chat hystory: ${JSON.stringify(CURRENT_MEMORY.CURRENT_CHAT_MEMEORY)}`,
    },
    messages.at(-1) || {
      role: "user",
      content: req.body.query || "Who is you ?",
    },
  ];

  console.log(updated_question);

  try {
    const response = await agent.invoke(
      {
        messages: updated_question,
      },
      { recursionLimit: 15 },
    );

    const result = response?.structuredResponse;
    res.json(result);

    if (!isExist) {
      await writeFile(targetConvId + "chat.json", JSON.stringify([]), "utf8");
    }

    await Promise.all([
      await CURRENT_MEMORY.RECYCLE_MEMORY(messages.at(-1), targetConvId),
      await CURRENT_MEMORY.RECYCLE_MEMORY(
        { role: "assistant", content: result },
        targetConvId,
      ),
    ]);

    //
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

router.post("/title", (req, res) => {
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt : "";
  const cleaned = prompt.replace(/\s+/g, " ").trim();
  const title = cleaned
    ? cleaned.slice(0, 48) + (cleaned.length > 48 ? "..." : "")
    : "New chat";
  res.json({ title });
});

export default router;
