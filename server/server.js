import express from "express";
import router from "./agent/agent.js";
import cors from "cors";
const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("This is root path");
});

app.use("/api", router);

app.listen(3000, () => {
  console.log("server is listening at prot 3000");
});
