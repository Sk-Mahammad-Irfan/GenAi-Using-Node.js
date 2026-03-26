async function talkToLLM() {
  try {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemma3:1b",
        prompt: "Full form of LLM",
        stream: false,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      console.log(data.response);
    } else {
      console.log("Error", res.status, res.statusText);
    }
  } catch (error) {
    console.log("Error:", error);
  }
}

talkToLLM();
