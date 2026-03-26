const { execSync } = require("child_process");

// 1. Secure Command Map
const allowedCommands = {
  check_cpu:
    "powershell \"(Get-Counter '\\Processor(_Total)\\% Processor Time').CounterSamples[0].CookedValue\"",
  check_disk: 'powershell "Get-PSDrive -PSProvider FileSystem"',
  list_files: 'powershell "Get-ChildItem"',
};

function runShell(cmdKey) {
  if (!allowedCommands[cmdKey]) return "Error: Command not allowed.";
  console.log(`💻 Executing: ${allowedCommands[cmdKey]}`);
  return execSync(allowedCommands[cmdKey]).toString();
}

// 2. The Agent Logic
async function runSystemAgent(query) {
  const prompt = `
    You are a System Admin. Tools: check_cpu, check_disk, list_files.
    If the user asks for system info, respond ONLY with JSON:
    {"tool": "command_name"}

    QUERY: ${query}
  `;

  const res = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma3:1b",
      prompt,
      format: "json",
      stream: false,
    }),
  });

  const { response } = await res.json();
  const intent = JSON.parse(response);

  // 3. Execute
  if (intent.tool && allowedCommands[intent.tool]) {
    const output = runShell(intent.tool);
    console.log(`\n📊 System Report:\n${output}`);
  } else {
    console.log(`🤖 AI: ${response}`);
  }
}

runSystemAgent("How much disk space do I have left?");
