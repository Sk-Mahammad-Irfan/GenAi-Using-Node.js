// Define your local "Tools"
const tools = {
  get_system_time: () => new Date().toLocaleTimeString(),
  restart_container: (name) => `🚀 Restarting Docker container: ${name}...`,
};

// The Tool-Aware Prompt
function createToolPrompt(query) {
  return `
You are a System Assistant. You have access to these tools:
- get_system_time()
- restart_container(container_name)

If the user wants to use a tool, respond ONLY with JSON in this format:
{"tool": "function_name", "args": ["arg1"]}

Otherwise, respond with a normal sentence.

USER QUERY: ${query}
`;
}

async function runAgent(query) {
  const res = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma3:1b",
      prompt: createToolPrompt(query),
      stream: false,
      format: "json", // Force JSON mode
    }),
  });

  const data = await res.json();
  const intent = JSON.parse(data.response);

  // Execute the function if a tool is requested
  if (intent.tool && tools[intent.tool]) {
    const result = tools[intent.tool](...(intent.args || []));
    console.log(`🛠️ Executing Tool [${intent.tool}]:`, result);
  } else {
    console.log("🤖 AI Response:", data.response);
  }
}

runAgent("Restart my database container");
