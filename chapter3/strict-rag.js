const { ChromaClient } = require("chromadb");

// 1. The Strict Prompt Template
function createStrictPrompt(context, query) {
  return `
### SYSTEM ROLE
You are a Senior Technical Support Agent. Your knowledge is strictly limited to the CONTEXT provided below.

### RULES
1. ONLY use the provided CONTEXT to answer.
2. If the answer is not in the context, reply exactly with: "I'm sorry, my current database doesn't contain that information."
3. DO NOT use outside knowledge or "hallucinate" facts.
4. Keep the answer technical and concise.

### CONTEXT
${context}

### USER QUERY
${query}

### FINAL RESPONSE:
`;
}

// 2. The Execution Engine
async function askStrictRAG(question) {
  const client = new ChromaClient({ path: "http://localhost:8000" });

  try {
    const collection = await client.getOrCreateCollection({ name: "dev_docs" });

    // Step 1: Retrieve context from ChromaDB
    console.log(`🔍 Searching for: "${question}"`);
    const results = await collection.query({
      queryTexts: [question],
      nResults: 2,
    });

    // Flatten results into a single string
    const context =
      results.documents[0].length > 0
        ? results.documents[0].join("\n---\n")
        : "NO CONTEXT FOUND";

    // Step 2: Build the Strict Prompt
    const finalPrompt = createStrictPrompt(context, question);

    // Step 3: Generate the response via Ollama
    console.log(`🤖 Generating grounded response...`);
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemma3:1b",
        prompt: finalPrompt,
        stream: false,
      }),
    });

    const data = await response.json();

    console.log("\n----------------------------");
    console.log("✅ AI Response:");
    console.log(data.response.trim());
    console.log("----------------------------\n");
  } catch (error) {
    console.error("❌ Pipeline Error:", error.message);
  }
}

askStrictRAG("What's new in Node.js 22?");
