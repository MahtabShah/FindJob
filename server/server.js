import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import router from "./agent/agent.js";
import testRouter from "./test/agent_test.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config();

const clientDistPath = path.resolve(__dirname, "../client/dist");

const app = express();
app.use(
  cors({
    origin: process.env.VITE_FRONTEND_URL || "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "20mb" }));

app.get("/", (req, res) => {
  res.send("This is the root..");
});

app.use("/api", router);
app.use("/test", testRouter);

app.use(express.static(clientDistPath));

app.use((req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is listening on http://0.0.0.0:${PORT}`);
});
