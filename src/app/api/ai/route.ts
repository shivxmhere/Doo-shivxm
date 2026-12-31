import { NextRequest, NextResponse } from "next/server";

interface AiRequestBody {
  taskType: string;
  prompt: string;
  context?: string;
  imageBase64?: string;
  clientKeys?: {
    groqKey?: string;
    geminiKey?: string;
  };
}

async function callGroq(apiKey: string, systemPrompt: string, userPrompt: string) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
      max_tokens: 600,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq ${res.status}: ${errText.slice(0, 180)}`);
  }
  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty Groq response");
  return text as string;
}

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string,
  imageBase64?: string
) {
  const parts: Record<string, unknown>[] = [
    { text: `${systemPrompt}\n\n${userPrompt}` },
  ];
  if (imageBase64) {
    const cleaned = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    parts.push({
      inline_data: {
        mime_type: "image/jpeg",
        data: cleaned,
      },
    });
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { temperature: 0.45, maxOutputTokens: 700 },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini ${res.status}: ${errText.slice(0, 180)}`);
  }
  const json = await res.json();
  const text =
    json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) throw new Error("Empty Gemini response");
  return text as string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AiRequestBody;
    const groqKey = process.env.GROQ_API_KEY || body.clientKeys?.groqKey || "";
    const geminiKey =
      process.env.GEMINI_API_KEY || body.clientKeys?.geminiKey || "";

    const systemPrompt = `You are Doo ShvXm AI, a concise high-energy personal coach for Shivam (IIT Patna BS CS & DA student, gym/lean-bulk athlete, XAUUSD trader). Live Context:\n${
      body.context ?? "No extra context."
    }\nRespond concisely, practically, and actionably.`;

    const preferGemini =
      Boolean(body.imageBase64) ||
      body.taskType === "food_estimate" ||
      body.taskType === "motto" ||
      body.taskType === "weekly_coach";

    const order: ("groq" | "gemini")[] = preferGemini
      ? ["gemini", "groq"]
      : ["groq", "gemini"];

    const errors: string[] = [];

    for (const provider of order) {
      if (provider === "groq" && groqKey && !body.imageBase64) {
        try {
          const text = await callGroq(groqKey, systemPrompt, body.prompt);
          return NextResponse.json({ ok: true, provider: "groq", text });
        } catch (err) {
          errors.push(err instanceof Error ? err.message : "Groq failed");
        }
      }
      if (provider === "gemini" && geminiKey) {
        try {
          const text = await callGemini(
            geminiKey,
            systemPrompt,
            body.prompt,
            body.imageBase64
          );
          return NextResponse.json({ ok: true, provider: "gemini", text });
        } catch (err) {
          errors.push(err instanceof Error ? err.message : "Gemini failed");
        }
      }
    }

    return NextResponse.json(
      {
        ok: false,
        error:
          errors.length > 0
            ? errors.join(" | ")
            : "No Groq or Gemini API key configured.",
      },
      { status: 503 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "AI route error",
      },
      { status: 400 }
    );
  }
}
