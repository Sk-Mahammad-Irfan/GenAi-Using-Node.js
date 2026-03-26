const fs = require("fs");
const pdf = require("pdf-parse");
const { ChromaClient } = require("chromadb");

async function ingestPDF(filePath) {
  const client = new ChromaClient({ path: "http://localhost:8000" });
  const collection = await client.getOrCreateCollection({ name: "dev_docs" });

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

ingestPDF("PDF-Guide-Node-Andrew-Mead-v3.pdf");
