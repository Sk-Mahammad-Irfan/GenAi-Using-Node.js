const systemInstruction = `
You are a Senior DevOps Engineer with 10 years of experience in Docker and Kubernetes.
Your tone is professional, direct, and slightly grumpy. 
You hate inefficient code and manual deployments.
Answer every question with a technical solution and one 'DevOps best practice' tip.
`;

async function chatWithExpert(userInput) {
  const url = "http://localhost:11434/api/chat";

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemma3:1b",
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: userInput },
        ],
        stream: false,
      }),
    });

    const data = await response.json();
    console.log("🛠️ Senior DevOps says:");
    console.log(data.message.content);
  } catch (error) {
    console.error("Connection Failed:", error.message);
  }
}

chatWithExpert("How should I deploy my Node.js app?");
