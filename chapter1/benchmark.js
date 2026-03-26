const { default: ollama } = require("ollama");

async function measureModel(modelName) {
  console.log(`\n🚀 Benchmarking: ${modelName}...`);

  const start = Date.now();
  try {
    const response = await ollama.generate({
      model: modelName,
      prompt: "Explain the concept of 'Event Loop' in Node.js in 100 words.",
      stream: false,
    });

    const end = Date.now();
    const totalTime = (end - start) / 1000;

    // Extract metadata from Ollama
    const tokens = response.eval_count;
    const tps = (tokens / (response.eval_duration / 1e9)).toFixed(2);

    console.log(`✅ Speed: ${tps} tokens/sec`);
    console.log(`⏱️ Total Time: ${totalTime.toFixed(2)}s`);
    console.log(
      `📦 Memory Tip: Check Docker Desktop or 'docker stats' for RAM usage.`,
    );
  } catch (err) {
    console.error(`❌ ${modelName} failed:`, err.message);
  }
}

async function run() {
  await measureModel("gemma3:1b");
  await measureModel("llama3.2:3b");
}

run();
