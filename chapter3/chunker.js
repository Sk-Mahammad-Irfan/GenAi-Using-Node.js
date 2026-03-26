// 1. Fixed-size Window (Simple)
function fixedSizeChunk(text, size) {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}

// 2. Simple Recursive Chunker (Splits by Paragraphs/Sentences)
function recursiveChunk(text, maxSize) {
  if (text.length <= maxSize) return [text];

  // Try splitting by paragraph first, then newline
  const separators = ["\n\n", "\n", ". "];
  let splitText = [];

  for (const sep of separators) {
    const parts = text.split(sep);
    if (parts.length > 1) {
      // Logic to recombine parts until they hit maxSize
      let currentChunk = "";
      for (const part of parts) {
        if ((currentChunk + part).length < maxSize) {
          currentChunk += part + sep;
        } else {
          splitText.push(currentChunk.trim());
          currentChunk = part + sep;
        }
      }
      if (currentChunk) splitText.push(currentChunk.trim());
      return splitText;
    }
  }
  return fixedSizeChunk(text, maxSize); // Fallback
}

const largeText =
  "Node.js is built on V8. \n\nIt handles async I/O. \n\nIt is perfect for GenAI.";
console.log("Recursive Chunks:", recursiveChunk(largeText, 30));
