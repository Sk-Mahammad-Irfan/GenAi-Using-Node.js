const { ChromaClient } = require("chromadb");
const { execSync } = require("child_process");
const fs = require("fs");

// --- Global Config ---
const OLLAMA = "http://localhost:11434/api/generate";
const chroma = new ChromaClient({
  host: "localhost",
  port: 8000,
  ssl: false,
});

// --- 1. The Core Multi-Tool Logic ---
const tools = {
  check_system: () => {
    if (process.platform === "win32") {
      return execSync(
        'powershell "Get-PSDrive -PSProvider FileSystem"',
      ).toString();
    } else {
      return execSync("df -h .").toString();
    }
  },

  read_docs: async (query) => {
    try {
      const col = await chroma.getOrCreateCollection({ name: "pdf_docs" });

      const res = await col.query({
        queryTexts: [query],
        nResults: 2,
      });

      if (
        !res ||
        !res.documents ||
        res.documents.length === 0 ||
        !res.documents[0] ||
        res.documents[0].length === 0
      ) {
        return "No relevant documents found.";
      }

      // Flatten and join all results
      const docs = res.documents.flat().filter(Boolean);

      return docs.join("\n\n---\n\n");
    } catch (err) {
      console.error("❌ ChromaDB Error:", err.message);
      return "Error retrieving documents.";
    }
  },

  fix_code: (code, error) => `Fixing: ${code} \nError: ${error}`,
};

// --- 2. The Unified Brain ---
async function runMasterAgent(input, imagePath = null) {
  let history = `User: ${input}\n`;
  let steps = 0;
  const MAX_STEPS = 5;

  while (steps < MAX_STEPS) {
    steps++;

    const payload = {
      model: imagePath ? "llava" : "gemma3:1b",
      prompt: `You are a Senior Dev Agent.

            User request may contain MULTIPLE tasks.

            Rules:
            1. Use tools ONLY if required
            2. After using tools → MUST give final answer
            3. Do NOT repeat same tool

            History:
            ${history}

            Tools: ${Object.keys(tools).join(", ")}

            Respond ONLY JSON:
            {"tool": "name", "args": []}
                OR
            {"answer": "final answer"}`,
      format: "json",
      stream: false,
    };

    if (imagePath && steps === 1) {
      payload.images = [fs.readFileSync(imagePath, { encoding: "base64" })];
    }

    const res = await fetch(OLLAMA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const { response } = await res.json();

    let intent;
    try {
      intent = JSON.parse(response);
    } catch (e) {
      return console.error("❌ Invalid JSON:", response);
    }

    // TOOL EXECUTION
    if (
      intent.tool &&
      tools[intent.tool] &&
      !history.includes(`Tool ${intent.tool} result`)
    ) {
      const result = await tools[intent.tool](...(intent.args || []));
      history += `Tool ${intent.tool} result:\n${result}\n`;
    } else {
      // FINAL STEP ONLY PRINTED
      const finalRes = await fetch(OLLAMA, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gemma3:1b",
          prompt: `User asked: ${input}

            We executed tools and got:

            ${history}

            Now give a complete final answer (concise):`,
          stream: false,
        }),
      });

      const data = await finalRes.json();

      console.log("\n✅ FINAL ANSWER:\n");
      console.log(data.response);
      return;
    }
  }

  console.log("⛔ Max steps reached.");
}

// Test
runMasterAgent("Check disk space and tell me what is async functions?");
