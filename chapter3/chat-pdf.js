const { ChromaClient } = require("chromadb");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const readline = require("readline");

const CHROMA_HOST = "localhost";
const CHROMA_PORT = 8000;
const OLLAMA_URL = "http://localhost:11434";
const PDF_PATH = "./PDF-Guide-Node-Andrew-Mead-v3.pdf";
const COLLECTION_NAME = "pdf_docs";

const chroma = new ChromaClient({
  host: CHROMA_HOST,
  port: CHROMA_PORT,
  ssl: false,
});

function recursiveChunk(text, maxSize = 1000) {
  const separators = ["\n\n", "\n", ". "];
  let chunks = [];

  for (const sep of separators) {
    const parts = text.split(sep);
    if (parts.length > 1) {
      let current = "";
      for (const part of parts) {
        if ((current + part).length < maxSize) {
          current += part + sep;
        } else {
          chunks.push(current.trim());
          current = part + sep;
        }
      }
      if (current) chunks.push(current.trim());
      return chunks.filter((c) => c.length > 50);
    }
  }

  // Fallback
  for (let i = 0; i < text.length; i += maxSize) {
    chunks.push(text.slice(i, i + maxSize));
  }
  return chunks;
}

async function getEmbedding(text) {
  const cleanText = text.replace(/\0/g, "").trim();
  if (!cleanText) return null;

  try {
    const response = await fetch(`${OLLAMA_URL}/api/embeddings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "nomic-embed-text",
        prompt: cleanText,
      }),
    });

    const data = await response.json();

    if (
      !data.embedding ||
      !Array.isArray(data.embedding) ||
      data.embedding.length === 0 ||
      !data.embedding.every((n) => typeof n === "number")
    ) {
      return null;
    }

    return data.embedding;
  } catch (err) {
    return null;
  }
}

async function ingest() {
  try {
    if (!fs.existsSync(PDF_PATH)) {
      console.log(`⚠️ Missing file: ${PDF_PATH}. Skipping ingestion.`);
      return;
    }

    console.log("📄 Reading PDF...");
    const buffer = fs.readFileSync(PDF_PATH);
    const { text } = await pdfParse(buffer);

    const chunks = recursiveChunk(text);
    console.log(`🧩 ${chunks.length} smart chunks created`);

    // if (COLLECTION_NAME) {
    //   await chroma.deleteCollection({ name: COLLECTION_NAME });
    // }

    const collection = await chroma.getOrCreateCollection({
      name: COLLECTION_NAME,
      metadata: { "hnsw:space": "cosine" },
    });

    console.log("🧠 Generating embeddings (this takes a moment)...");

    const validIds = [];
    const validDocs = [];
    const validEmbeddings = [];
    const validMeta = [];

    for (let i = 0; i < chunks.length; i++) {
      process.stdout.write(`\rEmbedding ${i + 1}/${chunks.length}`);
      const embedding = await getEmbedding(chunks[i]);

      if (embedding !== null) {
        validIds.push(`doc-${i}`);
        validDocs.push(chunks[i]);
        validEmbeddings.push(embedding);
        validMeta.push({ source: PDF_PATH });
      }
    }

    console.log("\n💾 Storing in Chroma...");

    await collection.add({
      ids: validIds,
      documents: validDocs,
      embeddings: validEmbeddings,
      metadatas: validMeta,
    });

    console.log("✅ PDF successfully added to ChromaDB\n");
  } catch (err) {
    console.error("❌", err.response?.data || err?.message);
  }
}

async function queryChroma(query, topK = 3) {
  const client = new ChromaClient({
    host: CHROMA_HOST,
    port: CHROMA_PORT,
    ssl: false,
  });

  const collection = await client.getOrCreateCollection({
    name: COLLECTION_NAME,
  });

  const queryEmbedding = await getEmbedding(query);

  const results = await collection.query({
    queryEmbeddings: [queryEmbedding],
    nResults: topK,
  });

  if (
    !results ||
    !results.documents ||
    !Array.isArray(results.documents) ||
    results.documents.length === 0 ||
    !Array.isArray(results.documents[0])
  ) {
    return [];
  }

  if (!results.documents[0].length) return [];

  const distance = results.distances[0][0];
  const hasData = results.documents[0].length > 0;

  if (!hasData || distance > 1.5) {
    console.log(
      `⚠️ Logic: Context irrelevant (Distance: ${distance?.toFixed(2)}). Skipping AI.`,
    );
    return "I'm sorry, I don't have any local data regarding that topic.";
  }

  return results.documents[0];
}

function manageContext(chunks) {
  const MAX_CHARS = 4000;
  let combined = chunks.join("\n---\n");
  return combined.length > MAX_CHARS
    ? combined.substring(0, MAX_CHARS) + "..."
    : combined;
}

async function chatWithGemma3(query) {
  const contextChunks = await queryChroma(query, 3);

  if (contextChunks.length === 0) {
    process.stdout.write("I don't have that information in the PDF.\n");
    return;
  }

  const safeContext = manageContext(contextChunks);

  const prompt = `
### SYSTEM ROLE
You are an expert technical assistant. Your knowledge is strictly limited to the CONTEXT below.

### RULES
1. Answer ONLY using the CONTEXT.
2. If the answer is missing, say EXACTLY: "I cannot find this in the document."
3. Do not hallucinate. Keep it concise.

### CONTEXT
${safeContext}

### USER QUESTION
${query}

### RESPONSE:`;

  const response = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gemma3:1b",
      prompt,
      stream: true,
      options: {
        temperature: 0,
        num_predict: 300,
      },
    }),
  });

  return new Promise(async (resolve, reject) => {
    let fullResponse = "";

    try {
      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter(Boolean);

        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);

            if (parsed.response) {
              process.stdout.write(parsed.response);
              fullResponse += parsed.response;
            }

            if (parsed.done) {
              resolve(fullResponse.trim());
            }
          } catch (err) {
            // ignore partial JSON chunks
          }
        }
      }

      resolve(fullResponse.trim());
    } catch (err) {
      reject(err);
    }
  });
}

async function startChat() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("📝 Chat with your PDF. Type 'exit' to quit.\n");

  rl.on("line", async (input) => {
    if (input.toLowerCase() === "exit") {
      console.log("👋 Goodbye!");
      rl.close();
      process.exit(0);
    }

    console.log("💡 Gemma3 thinking...\n");

    try {
      process.stdout.write("🤖 Gemma3: ");
      await chatWithGemma3(input);
      console.log("\n");
    } catch (err) {
      console.error("❌ Error:", err.message);
    }

    rl.prompt();
  });

  rl.prompt();
}

async function main() {
  await ingest();
  startChat();
}

main();
