const { ChromaClient } = require("chromadb");

async function safeAskRAG(question) {
  const client = new ChromaClient({ path: "http://localhost:8000" });

  try {
    const collection = await client.getOrCreateCollection({ name: "dev_docs" });

    const results = await collection.query({
      queryTexts: [question],
      nResults: 1,
    });

    const distance = results.distances[0][0];
    const hasData = results.documents[0].length > 0;

    if (!hasData || distance > 1.5) {
      console.log(
        `⚠️ Logic: Context irrelevant (Distance: ${distance?.toFixed(2)}). Skipping AI.`,
      );
      return "I'm sorry, I don't have any local data regarding that topic.";
    }

    const context = results.documents[0][0];

    const prompt = `
      CONTEXT: ${context}
      USER QUESTION: ${question}
      
      INSTRUCTION: Answer ONLY using the context. 
      If the context does not contain the specific answer, say "I cannot find this in my database."
    `;

    console.log(
      `🤖 Generating safe response (Distance: ${distance.toFixed(2)})...`,
    );

    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemma3:1b",
        prompt: prompt,
        stream: false,
      }),
    });

    const data = await response.json();
    console.log("\n✅ AI Response:", data.response.trim());
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

safeAskRAG("What is ChromaDB?");
