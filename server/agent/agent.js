import { GoogleGenAI, Type } from "@google/genai";
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { getMarketInsightsData } from "../tools/current_insight.js";
import { searchJobsData } from "../tools/job_search.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

const router = express.Router();

const SYSTEM_INSTRUCTION = `You are CareerMAP, an AI Career Mapping and Technical Mentoring assistant.

Your capabilities:
1. General Concepts & Technical Questions: If the user asks about a concept (e.g., "What is RAG?", "Explain Docker", "System Design basics"), explain it clearly and thoroughly with examples in Markdown. Do NOT include job cards unless they ask for jobs.
2. Job Search & Job Links: If the user asks for jobs, openings, internships, or apply links, call the job_search tool and return relevant job cards with role, company, location, skills, and applyLink.
3. Market Insights & Related Jobs: If the user asks for market insights, industry trends, salary/demand trends, or career insights with related jobs, call BOTH current_market_insight and job_search tools, and present:
   - Key in-demand skills
   - Structured market insight cards
   - Matching job cards with apply links
4. Resume PDF Analysis: If the user attaches a Resume PDF (or text resume), carefully read the entire resume, extract their core skills, summarize strengths and gaps, and recommend matching roles/jobs (calling job_search if helpful).

Be accurate, concise, helpful, and encouraging.`;

const STRUCTURED_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    response: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            enum: ["text", "skills", "marketInsights", "jobs"],
          },
          text: {
            type: Type.STRING,
            description: "Markdown explanation or summary when type is 'text'",
          },
          skills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              "List of relevant or in-demand skills when type is 'skills'",
          },
          marketInsights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
              },
              required: ["title", "summary"],
            },
            description: "Market insights when type is 'marketInsights'",
          },
          jobs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                company: { type: Type.STRING },
                location: { type: Type.STRING },
                skills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                applyLink: { type: Type.STRING },
              },
              required: ["role", "company", "applyLink"],
            },
            description: "Job listings with apply links when type is 'jobs'",
          },
        },
        required: ["type"],
      },
    },
  },
  required: ["response"],
};

const TOOL_DECLARATIONS = [
  {
    name: "current_market_insight",
    description:
      "Search for current industry demand, top required skills, hiring trends, and career insights for a skill or role.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        skill: {
          type: Type.STRING,
          description:
            "The skill or domain (e.g., AI/ML, SDE, React, Data Science)",
        },
      },
      required: ["skill"],
    },
  },
  {
    name: "job_search",
    description:
      "Search for job opportunities and direct apply links for a specific skill or role.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        skill: {
          type: Type.STRING,
          description: "The skill or role to find jobs for",
        },
      },
      required: ["skill"],
    },
  },
];

function resolveModelName() {
  return (process.env.MODEL_NAME || "").trim() || "gemini-3.5-flash-lite";
}

function getGenAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatAgentError(err) {
  const rawMessage =
    err instanceof Error ? err.message : "Failed to run career agent.";
  if (
    rawMessage.includes("API_KEY_INVALID") ||
    rawMessage.includes("API key not valid") ||
    rawMessage.includes("PERMISSION_DENIED")
  ) {
    return "Invalid Gemini API key.";
  }
  if (rawMessage.includes("404") || rawMessage.includes("NOT_FOUND")) {
    return "Configured Gemini model was not found.";
  }
  return rawMessage;
}

function stripDataUrlPrefix(dataUrl = "") {
  const idx = dataUrl.indexOf("base64,");
  if (idx !== -1) {
    return dataUrl.slice(idx + 7);
  }
  return dataUrl;
}

function buildContentsFromBody(body = {}) {
  const contents = [];

  if (Array.isArray(body.messages) && body.messages.length > 0) {
    for (const msg of body.messages) {
      if (!msg) continue;
      const role = msg.role === "assistant" ? "model" : "user";
      const parts = [];

      if (Array.isArray(msg.attachments)) {
        for (const att of msg.attachments) {
          if (!att || !att.data) continue;
          if (att.kind === "pdf" || att.mimeType === "application/pdf") {
            parts.push({
              inlineData: {
                mimeType: "application/pdf",
                data: stripDataUrlPrefix(att.data),
              },
            });
          } else if (
            att.kind === "image" &&
            att.mimeType?.startsWith("image/")
          ) {
            parts.push({
              inlineData: {
                mimeType: att.mimeType,
                data: stripDataUrlPrefix(att.data),
              },
            });
          } else if (att.kind === "text") {
            parts.push({
              text: `[Attached file: ${att.name || "file.txt"}]\n${att.data}`,
            });
          }
        }
      }

      if (typeof msg.content === "string" && msg.content.trim()) {
        parts.push({ text: msg.content.trim() });
      } else if (parts.length > 0 && role === "user") {
        parts.push({
          text: "Analyze the attached resume PDF or file, extract key skills, give actionable feedback, and recommend matching job roles.",
        });
      }

      if (parts.length > 0) {
        contents.push({ role, parts });
      }
    }
  }

  if (contents.length === 0) {
    const fallbackPrompt =
      typeof body.prompt === "string" && body.prompt.trim()
        ? body.prompt.trim()
        : "Give me some current market insight and some jobs for AI/ML";
    contents.push({
      role: "user",
      parts: [{ text: fallbackPrompt }],
    });
  }

  return contents;
}

function shouldUseStructuredCards(body = {}, usedTools = false) {
  if (usedTools) return true;
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const lastMsg = messages[messages.length - 1];
  const hasPdf =
    Array.isArray(lastMsg?.attachments) &&
    lastMsg.attachments.some(
      (a) => a?.kind === "pdf" || a?.mimeType === "application/pdf",
    );
  if (hasPdf) return true;

  const text = (
    (typeof body.prompt === "string" ? body.prompt : "") ||
    (typeof lastMsg?.content === "string" ? lastMsg.content : "")
  ).toLowerCase();

  return /\b(job|jobs|opening|openings|hiring|apply|link|links|career|market|insight|insights|trend|trends|salary|skills|resume|cv|match|role|roles|intern|internship|sde)\b/.test(
    text,
  );
}

function executeToolCall(call) {
  const skill = call?.args?.skill || "AI/ML";
  if (call?.name === "current_market_insight") {
    return getMarketInsightsData(skill);
  }
  if (call?.name === "job_search") {
    return { jobs: searchJobsData(skill) };
  }
  return { error: `Unknown tool: ${call?.name}` };
}

async function runCareerAgent(body = {}) {
  const ai = getGenAIClient();
  const model = resolveModelName();
  const contents = buildContentsFromBody(body);

  const customInstructions =
    typeof body.customInstructions === "string" &&
    body.customInstructions.trim()
      ? `\n\nUser custom instructions:\n${body.customInstructions.trim()}`
      : "";

  const systemInstruction = `${SYSTEM_INSTRUCTION}${customInstructions}`;

  const workingContents = [...contents];
  let usedTools = false;
  let lastText = "";

  for (let round = 0; round < 3; round++) {
    const res = await ai.models.generateContent({
      model,
      contents: workingContents,
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
      },
    });

    const functionCalls = res.functionCalls;
    if (Array.isArray(functionCalls) && functionCalls.length > 0) {
      usedTools = true;
      const modelParts = res.candidates?.[0]?.content?.parts || [];
      if (modelParts.length > 0) {
        workingContents.push({ role: "model", parts: modelParts });
      }

      const responseParts = functionCalls.map((call) => ({
        functionResponse: {
          name: call.name,
          response: executeToolCall(call),
        },
      }));
      workingContents.push({ role: "user", parts: responseParts });
      continue;
    }

    lastText = (res.text || "").trim();
    break;
  }

  if (!shouldUseStructuredCards(body, usedTools) && lastText) {
    return {
      response: [{ type: "text", text: lastText }],
    };
  }

  const formattingContents = [...workingContents];
  if (lastText) {
    formattingContents.push({
      role: "model",
      parts: [{ text: lastText }],
    });
    formattingContents.push({
      role: "user",
      parts: [
        {
          text: "Convert the answer and any gathered insights, skills, or job listings into the required structured JSON response. Only include 'jobs' blocks if job opportunities/links are relevant; include 'skills' and 'marketInsights' when market insights, trends, or resume analysis are relevant; always include a helpful 'text' summary.",
        },
      ],
    });
  }

  const structuredRes = await ai.models.generateContent({
    model,
    contents: formattingContents,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: STRUCTURED_RESPONSE_SCHEMA,
    },
  });

  const jsonText = (structuredRes.text || "{}").trim();
  try {
    const parsed = JSON.parse(jsonText);
    if (parsed && Array.isArray(parsed.response)) {
      return parsed;
    }
  } catch {
    // Fallback to plain text block if JSON parse fails
  }

  return {
    response: [
      {
        type: "text",
        text: lastText || jsonText || "I could not generate a response.",
      },
    ],
  };
}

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
  try {
    const data = await runCareerAgent(req.body);
    res.json(data);
  } catch (err) {
    console.error("Agent POST error:", err);
    res.status(500).json({
      error: formatAgentError(err),
    });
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
