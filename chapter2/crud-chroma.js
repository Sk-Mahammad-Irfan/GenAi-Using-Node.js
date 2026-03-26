const { ChromaClient } = require("chromadb");

async function manageData() {
  const client = new ChromaClient({ path: "http://localhost:8000" });
  const collection = await client.getOrCreateCollection({ name: "dev_docs" });

  const id = "react_01";
  const text = "React uses a virtual DOM for efficient rendering.";
  const metadata = { category: "frontend", difficulty: "intermediate" };

  console.log("📥 Adding document to collection...");
  await collection.add({
    ids: [id],
    metadatas: [metadata],
    documents: [text],
  });

  const count = await collection.count();
  console.log(`✅ Collection now contains ${count} documents.`);
}

manageData();
