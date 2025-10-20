import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

app.post("/", async (req, res) => {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "Missing OPENAI_API_KEY" });

    const { prompt } = req.body;
    const payload = {
      model: "gpt-5",
      input: [
        { role: "system", content: "You are a professional fact-checker. Respond in English." },
        { role: "user", content: prompt }
      ],
      reasoning: { effort: "high", summary: "auto" },
      text: { verbosity: "medium" },
      tools: [{ type: "web_search", user_location: { type: "approximate" }, search_context_size: "medium" }],
      temperature: 0.4
    };

    const openaiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await openaiResponse.json();
    const text = data.output?.[0]?.content?.[0]?.text || data.output_text || "";

    res.json({ text });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`✅ Fact-check proxy running on port ${port}`));
