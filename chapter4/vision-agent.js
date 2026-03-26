const fs = require("fs");

async function describeImage(imagePath, userPrompt) {
  try {
    if (!fs.existsSync(imagePath)) {
      throw new Error("Image file not found");
    }

    const imageBase64 = fs.readFileSync(imagePath, "base64");

    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "moondream",
        prompt: userPrompt,
        images: [imageBase64],
        stream: false,
      }),
    });

    const text = await res.text();

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${text}`);
    }

    const data = JSON.parse(text);

    console.log("\n👁️ AI Vision Analysis:");
    console.log(data.response);
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
}

const prompt = `
You are a senior JavaScript engineer.

The image contains a screenshot of code.

Tasks:
1. Extract the code
2. Find bugs
3. Suggest fixes

Be precise and technical.
`;

describeImage("./screenshot.png", prompt);
