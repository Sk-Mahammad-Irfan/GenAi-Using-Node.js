require('dotenv').config();

async function checkHealth() {
  console.log("🔍 Checking GenAI Stack...");

  try {
    // Check Ollama
    const ollamaRes = await fetch(`${process.env.OLLAMA_URL}/api/tags`);
    const models = await ollamaRes.json();
    console.log("✅ Ollama: Online");
    console.log(`📦 Models Available: ${models.models.map(m => m.name).join(', ')}`);

    // Check ChromaDB
    const chromaRes = await fetch(`${process.env.CHROMA_URL}/api/v1/heartbeat`);
    if (chromaRes.ok) console.log("✅ ChromaDB: Online");

  } catch (err) {
    console.error("❌ Service Error:", err.message);
  }
}

checkHealth();