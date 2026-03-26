const { ChromaClient } = require("chromadb");

async function searchKnowledge() {
  const client = new ChromaClient({ path: "http://localhost:8000" });
  const collection = await client.getOrCreateCollection({ name: "dev_docs" });

  const queryText = "How does Node handle many connections?";

  console.log(`🔍 Searching for: "${queryText}"`);

  // Chroma will automatically embed the 'queryTexts' for us
  // using the model associated with the collection.
  const results = await collection.query({
    queryTexts: [queryText],
    nResults: 3,
  });

  console.log("\n🎯 Top 3 Relevant Results:");
  results.documents[0].forEach((doc, i) => {
    console.log(
      `${i + 1}. ${doc} (Metadata: ${JSON.stringify(results.metadatas[0][i])})`,
    );
  });
}

searchKnowledge();
