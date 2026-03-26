const { ChromaClient } = require("chromadb");

async function initChroma() {
  const client = new ChromaClient({ path: "http://localhost:8000" });

  try {
    const heartbeat = await client.heartbeat();
    console.log("💓 ChromaDB Heartbeat:", heartbeat);

    const collection = await client.getOrCreateCollection({
      name: "my_genai_knowledge",
    });

    console.log("✅ Collection ready:", collection.name);
  } catch (error) {
    console.error("❌ Connection failed. Is Docker running?", error.message);
  }
}

initChroma();
