const { ChromaClient } = require("chromadb");

async function askRAG(question) {
  const client = new ChromaClient({ path: "http://localhost:8000" });
  const collection = await client.getOrCreateCollection({ name: "dev_docs" });

  console.log(`\n🔍 Step 1 & 2: Finding context for: "${question}"`);

  // Chroma handles embedding the query text for us
  const results = await collection.query({
    queryTexts: [question],
    nResults: 2,
  });

  const context = results.documents[0].join("\n---\n");

  console.log(`🛠️ Step 3: Augmenting Prompt...`);

  const systemPrompt = `
    You are a technical assistant. Use the following context to answer the user's question.
    If the answer isn't in the context, say "I don't have that information in my database."
    
    Context:
    ${context}
  `;

  console.log(`🤖 Step 4: Generating Answer...`);

  const response = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma3:1b",
      prompt: `System: ${systemPrompt}\nUser: ${question}`,
      stream: false,
    }),
  });

  const data = await response.json();
  console.log("\n✅ AI Response:");
  console.log(data.response);
}

askRAG("What are the benefits of Node.js?");
