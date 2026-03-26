async function talkToLLM() {
  try {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemma3:1b",
        prompt: "Full form of LLM",
        stream: true,
      }),
    });
    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;
      const chunckText = decoder.decode(value, { stream: true });

      try {
        const json = JSON.parse(chunckText);

        if (typeof process != "undefined") {
          process.stdout.write(json.response);
        } else {
          console.log(json.response);
        }
      } catch (error) {
        console.log(error);
      }
    }
  } catch (error) {
    console.log("Error:", error);
  }
}

talkToLLM();
