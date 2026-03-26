const fs = require("fs");
const path = require("path");
const { ChromaClient } = require("chromadb");

async function ingestFolder(folderPath) {
  const client = new ChromaClient({ path: "http://localhost:8000" });
  const collection = await client.getOrCreateCollection({ name: "dev_docs" });

  const files = fs
    .readdirSync(folderPath)
    .filter((file) => file.endsWith(".txt") || file.endsWith(".md"));

  for (const file of files) {
    const fullPath = path.join(folderPath, file);
    const content = fs.readFileSync(fullPath, "utf-8");

    console.log(`📥 Ingesting: ${file}...`);

    await collection.add({
      ids: [file], // Using filename as a unique ID
      metadatas: [{ source: file, type: path.extname(file) }],
      documents: [content],
    });
  }

  const count = await collection.count();
  console.log(`✅ Success! Database now has ${count} documents.`);
}

ingestFolder("./knowledge");
