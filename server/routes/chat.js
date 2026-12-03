import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { CURRENT_CHAT_MEMEORY } from "../agent/memoryManagement.js";
import { model, agent } from "../agent/agent.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

const router = express.Router();
const CURRENT_MEMORY = new CURRENT_CHAT_MEMEORY();
let MESSAGE_RESET = true;

async function FETCH_MEMEORY(hystrory, isMessageReset) {
  if (isMessageReset === true) {
    const PREV_PROMISES = hystrory
      ?.slice(-10)
      ?.map((conv) => CURRENT_MEMORY.RECYCLE_MEMORY(conv));
    await Promise.all(PREV_PROMISES);
  }
  return "PREV CHAT RECOVERED";
}

router.post("/chat", async (req, res) => {
  const hystrory = req.body.messages;
  // console.log("hystrory : ", hystrory);
  // console.log("MEMORY : ", CURRENT_MEMORY.CURRENT_CHAT_MEMEORY);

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
    const [response, ...rest] = await Promise.all([
      await agent.invoke(
        {
          messages: updated_question,
        },
        { recursionLimit: 15 },
      ),

      await FETCH_MEMEORY(hystrory, MESSAGE_RESET),
      await CURRENT_MEMORY.RECYCLE_MEMORY(hystrory.at(-2) || {}),
    ]);

    MESSAGE_RESET = false;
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

router.post("/title", (req, res) => {
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt : "";
  const cleaned = prompt.replace(/\s+/g, " ").trim();
  const title = cleaned
    ? cleaned.slice(0, 48) + (cleaned.length > 48 ? "..." : "")
    : "New chat";
  res.json({ title });
});

export default router;
