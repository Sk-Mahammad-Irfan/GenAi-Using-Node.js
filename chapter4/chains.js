async function callOllama(prompt) {
  const res = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma3:1b",
      prompt,
      stream: false,
    }),
  });
  const data = await res.json();
  return data.response.trim();
}

async function runChain(rawText) {
  // LINK 1: Summarize
  console.log("🔗 Chain 1: Summarizing...");
  const summary = await callOllama(
    `Summarize this in one sentence: ${rawText}`,
  );
  console.log(`📝 Summary: ${summary}`);

  // LINK 2: Translate
  console.log("🔗 Chain 2: Translating to German...");
  const translation = await callOllama(`Translate this to German: ${summary}`);

  console.log(`\n✅ Final Pipeline Result:`);
  console.log(translation);
}

const news =
  "Node.js 24 has been released with native support for TypeScript and a new built-in SQLite driver.";
runChain(news);
