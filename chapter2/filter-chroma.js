const { ChromaClient } = require("chromadb");

async function filteredSearch() {
  const client = new ChromaClient({ path: "http://localhost:8000" });
  const collection = await client.getOrCreateCollection({ name: "dev_docs" });

  const queryText = "how do I optimize my code?";

  console.log(`🔍 Searching for: "${queryText}" (Category: backend)`);

  const results = await collection.query({
    queryTexts: [queryText],
    nResults: 2,
    where: { category: { $eq: "backend" } },
  });

  console.log("\n🎯 Filtered Results:");
  if (results.documents[0].length === 0) {
    console.log("No matching documents found in this category.");
  } else {
    results.documents[0].forEach((doc, i) => {
      console.log(`${i + 1}. ${doc}`);
    });
  }
}

filteredSearch();
