async function getEmbedding(text) {
  console.log(`Processing text: "${text}"...`);

  const res = await fetch("http://localhost:11434/api/embeddings", {
  method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "nomic-embed-text",
      prompt: text,
    }),
  });

  const data = await res.json();
  return data.embedding;
}

async function compare() {
  console.log((await getEmbedding("truck")).slice(0, 5));
  console.log((await getEmbedding("banana")).slice(0, 5));
}

compare();
