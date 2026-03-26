async function callAI(prompt, systemRole) {
  const res = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma3:1b",
      prompt: `System: ${systemRole}\nUser: ${prompt}`,
      stream: false,
    }),
  });
  const data = await res.json();
  return data.response.trim();
}

async function startOrchestration(userTask) {
  console.log("👔 Manager: Planning the project...");

  // Phase 1: The Manager Plans
  const plan = await callAI(
    userTask,
    "You are a Project Manager. Break the user's request into exactly 2 technical steps.",
  );

  console.log(`\n📋 The Plan:\n${plan}\n`);

  // Phase 2: The Worker Executes Step by Step
  const steps = plan.split("\n").filter((line) => line.length > 5);

  for (let i = 0; i < steps.length; i++) {
    console.log(`🛠️ Worker: Executing Step ${i + 1}...`);
    const code = await callAI(
      steps[i],
      "You are a Senior Node.js Developer. Write ONLY the code for this specific step.",
    );
    console.log(`\n--- Code for Step ${i + 1} ---\n${code}\n`);
  }
}

startOrchestration("Build a simple Express server with a root (/) route that returns 'Hello World'.");
