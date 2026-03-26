const fs = require("fs");
const pdf = require("pdf-parse");
const { ChromaClient } = require("chromadb");

const MAX_CONTEXT_CHARS = 6000;

function manageContext(documents) {
  let combinedContext = documents.join("\n---\n");

  if (combinedContext.length > MAX_CONTEXT_CHARS) {
    console.log(
      `⚠️ Context too large (${combinedContext.length} chars). Truncating...`,
    );
    return combinedContext.substring(0, MAX_CONTEXT_CHARS) + "... [Truncated]";
  }

  return combinedContext;
}

async function ingestPDF(filePath) {
  const client = new ChromaClient({ path: "http://localhost:8000" });

  const collection = await client.getOrCreateCollection({
    name: "dev_docs",
  });

  const dataBuffer = fs.readFileSync(filePath);

  try {
    const data = await pdf(dataBuffer);

    console.log(`📄 PDF Loaded: ${filePath}`);
    console.log(`📑 Pages extracted: ${data.numpages}`);

    const content = data.text.trim();

    await collection.add({
      ids: [filePath],
      metadatas: [{ source: filePath, pages: data.numpages }],
      documents: [content],
    });

    console.log("✅ PDF successfully indexed in ChromaDB.");
  } catch (err) {
    console.error("❌ PDF extraction failed:", err.message);
  }
}

async function optimizedRAG(question) {
  const client = new ChromaClient({ path: "http://localhost:8000" });

  const collection = await client.getOrCreateCollection({
    name: "dev_docs",
  });

  console.log(`🔎 Searching docs for: ${question}`);

  const results = await collection.query({
    queryTexts: [question],
    nResults: 5,
  });

  const retrievedDocs = results.documents[0];

  // Manage context
  const safeContext = manageContext(retrievedDocs);

  const prompt = `
You are a helpful developer assistant.

Context:
${safeContext}

Question:
${question}

Answer clearly using the context.
`;

  console.log("🧠 Sending prompt to Ollama...");

  const response = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma3:270m",
      prompt: prompt,
      stream: false,
    }),
  });

  const data = await response.json();

  console.log("\n🤖 AI Answer:\n");
  console.log(data.response);
}

async function run() {
  // Step 1: Index PDF
  await ingestPDF("PDF-Guide-Node-Andrew-Mead-v3.pdf");

  // Step 2: Ask question
  await optimizedRAG("How does Node.js handle asynchronous operations?");
}

run();
