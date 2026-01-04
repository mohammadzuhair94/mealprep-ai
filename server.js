require("dotenv").config();

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.get("/", (req, res) => {
  res.send("MealPrep AI server is running ✅ Try POST /suggest");
});
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post("/suggest", async (req, res) => {
  try {
    const { pantry = [], prefs = {} } = req.body;


    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        { role: "system", content: "You are a cooking assistant. Suggest 5 meals from pantry and prefs. Return JSON only." },
        { role: "user", content: JSON.stringify({ pantry, prefs }) }
      ],
      text: {
  format: {
    type: "json_schema",
    name: "meal_suggestions",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        suggestions: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              title: { type: "string" },
              minutes: { type: "integer" },
              difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
              why: { type: "string" },
              ingredientsUsed: { type: "array", items: { type: "string" } },
              missing: { type: "array", items: { type: "string" } },
              steps: { type: "array", items: { type: "string" } }
            },
            required: ["title", "minutes", "difficulty", "why", "ingredientsUsed", "missing", "steps"]
          }
        }
      },
      required: ["suggestions"]
    }
  }
}
    });

    res.json(JSON.parse(response.output_text));
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

app.listen(3000, () => {
  console.log("AI server running on http://localhost:3000");
});
