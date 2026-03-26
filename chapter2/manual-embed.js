export async function createEmbedding(text) {
  console.log(`📡 Encoding: "${text}"`);

  const res = await fetch("http://localhost:11434/api/embeddings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "nomic-embed-text",
      prompt: text,
    }),
  });

  const data = await res.json();

  const vector = data.embedding;

  console.log(`✅ Vector Dimensions: ${vector.length}`);
  console.log(`🔢 Preview (First 5): [${vector.slice(0, 5).join(", ")}]`);

  return vector;
}

createEmbedding("Node.js is great for building AI tools.");
