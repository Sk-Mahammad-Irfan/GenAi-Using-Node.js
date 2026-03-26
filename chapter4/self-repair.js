const { execSync } = require("child_process");
const fs = require("fs");

async function callAI(prompt) {
  const res = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "gemma3:1b", prompt, stream: false }),
  });
  const data = await res.json();
  return data.response.trim();
}

async function solveTask(task, maxAttempts = 3) {
  let currentCode = await callAI(
    `Write ONLY the Node.js code to: ${task}. No markdown.`,
  );
  let attempts = 0;

  while (attempts < maxAttempts) {
    attempts++;
    console.log(`\n🛠️ Attempt ${attempts}: Testing code...`);
    fs.writeFileSync("temp.js", currentCode);

    try {
      // Check syntax without running (safer for a demo)
      execSync("node -c temp.js");
      console.log("✅ Code is syntactically correct!");
      break;
    } catch (error) {
      console.log("❌ Error detected. Asking AI to fix...");
      const errorMsg = error.stderr.toString();

      currentCode = await callAI(
        `The following Node.js code has an error:\n${currentCode}\n\nError:\n${errorMsg}\n\nFix the code and output ONLY the corrected version.`,
      );
    }
  }

  console.log("\n🚀 Final Working Code:\n", currentCode);
}

solveTask(
  "Create a function that calculates the area of a circle but make a bracket syntax error in the code.",
);
