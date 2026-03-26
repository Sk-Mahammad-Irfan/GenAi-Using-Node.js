import { createEmbedding } from "./manual-embed.js";

function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    magnitudeA += vecA[i] * vecA[i];
    magnitudeB += vecB[i] * vecB[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  if (magnitudeA === 0 || magnitudeB === 0) return 0;

  return dotProduct / (magnitudeA * magnitudeB);
}

async function runComparison() {
  const v1 = await createEmbedding("I love JavaScript".toLowerCase());
  const v2 = await createEmbedding(("I enjoy coding with Node.js").toLowerCase());
  const v3 = await createEmbedding(("The weather is cold today").toLowerCase());
  const v4 = await createEmbedding(("Bananas grow on tropical trees").toLowerCase());

  console.log(
    `\n📊 Score (JS vs Coding): ${cosineSimilarity(v1, v2).toFixed(4)}`,
  );

  console.log(
    `📊 Score (JS vs Weather): ${cosineSimilarity(v1, v3).toFixed(4)}`,
  );

  console.log(
    `📊 Score (JS vs Banana): ${cosineSimilarity(v1, v4).toFixed(4)}`,
  );
}

runComparison();
