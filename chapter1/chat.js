const rl = require("readline").createInterface({
  input: process.stdin,
  output: process.stdout,
});

const history_messages = [
  {
    role: "system",
    content: "You are very helpful assisstant. Keep answers brief and short.",
  },
];

const chat = async () => {
  rl.question("You: ", async (userInput) => {
    if (userInput.toLowerCase() === "exit") return rl.close();

    history_messages.push({ role: "user", content: userInput });

    try {
      const res = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gemma3:1b",
          messages: history_messages,
          stream: false,
        }),
      });
      const data = await res.json();
      const aiResposne = data.message.content;

      console.log("AI:", aiResposne);
      history_messages.push({ role: "assistant", content: aiResposne });
    } catch (e) {
      console.log(e);
    }
    chat();
  });
};
chat();
