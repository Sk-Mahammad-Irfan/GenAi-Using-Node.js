const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  const { prompt } = req.body;

  const ollamaRes = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma3:1b",
      prompt: prompt,
      stream: false, // Keep it simple
    }),
  });

  const data = await ollamaRes.json();
  res.json({ answer: data.response });
});

app.listen(3000, () =>
  console.log("🚀 AI Server running on http://localhost:3000"),
);
