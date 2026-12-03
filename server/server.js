import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import router from "./routes/chat.js";
import testRouter from "./test/agent_test.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config();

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

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
  console.log(`Server is listening on http://localhost/${PORT}`);
});
