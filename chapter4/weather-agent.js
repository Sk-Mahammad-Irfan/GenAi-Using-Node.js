// ── 1. The Real-World Tool ────────────────────────────────────────
async function geocode_location(query) {
  console.log(`📡 Geocoding: "${query}"...`);

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  const data = await res.json();

  if (!data.results || data.results.length === 0) {
    throw new Error(`❌ No location found for "${query}"`);
  }

  const { name, country, admin1, latitude, longitude } = data.results[0];
  const label = [name, admin1, country].filter(Boolean).join(", ");
  console.log(`✅ Found: ${label} → (${latitude}, ${longitude})`);

  return { label, latitude, longitude };
}

// ── 2. Weather Tool ──────────────────────────────────────────
async function get_weather(latitude, longitude) {
  console.log(`🌤️  Fetching weather at (${latitude}, ${longitude})...`);

  // Note: In a real app, you'd geocode the name to lat/long first.
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
  const res = await fetch(url);
  const data = await res.json();

  const { temperature } = data.current_weather;
  return { temperature };
}

// ── 3. Agent Logic ───────────────────────────────────────────
async function extractLocationFromQuery(userQuery) {
  console.log(`🤖 Sending query to LLM: "${userQuery}"`);

  const prompt = `
    You are a location extraction assistant.
    Extract ONLY the city or country name from the user's query.
    Respond ONLY with this JSON format (no extra text):
    {"location": "City Name"}

    If no location is found, respond: {"location": null}

    QUERY: ${userQuery}
  `;

  const res = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma3:1b",
      prompt: prompt,
      format: "json",
      stream: false,
    }),
  });

  const { response } = await res.json();
  const intent = JSON.parse(response);
  return intent.location;
}

// ── 4. Main Agent Runner ─────────────────────────────────────
async function runWeatherAgent(userQuery) {
  console.log(`👤 User: "${userQuery}"`);

  try {
    const locationName = await extractLocationFromQuery(userQuery);

    if (!locationName) {
      console.log("🤖 AI: Sorry, I couldn't find a location in your query.");
      return;
    }

    console.log(`🔍 Extracted location: "${locationName}"`);

    const { label, latitude, longitude } = await geocode_location(locationName);
    const weather = await get_weather(latitude, longitude);

    console.log(`\n🌍 Weather Report for ${label}`);
    console.log(`   🌡️  Temperature : ${weather.temperature}°C`);
  } catch (err) {
    console.error(`❌ Error: ${err.message}`);
  }
}

runWeatherAgent("What is the weather like in Hyderabad?");
