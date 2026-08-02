const OFFLINE_TEMPLATES = [
  (topic: string) =>
    `Still thinking about ${topic}. The quiet version won today.`,
  (topic: string) =>
    `${topic} — not polished, just honest. Shipping the draft.`,
  (topic: string) =>
    `A note on ${topic}: less noise, more signal. Who else feels this?`,
  (topic: string) =>
    `Caught myself mid-${topic} and decided to write it down before it vanished.`,
  (topic: string) =>
    `${topic.charAt(0).toUpperCase()}${topic.slice(1)} energy. Keeping this one short on purpose.`,
];

const BLOCKED = [
  /\b(kill yourself|kys)\b/i,
  /\b(hate speech|slur)\b/i,
  /\b(explicit sexual)\b/i,
];

export function moderateContent(text: string): {
  ok: boolean;
  reason?: string;
} {
  const trimmed = text.trim();
  if (!trimmed) {
    return { ok: false, reason: "Post cannot be empty." };
  }
  if (trimmed.length > 500) {
    return { ok: false, reason: "Posts are limited to 500 characters." };
  }
  for (const pattern of BLOCKED) {
    if (pattern.test(trimmed)) {
      return {
        ok: false,
        reason: "This draft was blocked by Pulse's lightweight safety filter.",
      };
    }
  }
  return { ok: true };
}

function offlineSuggestions(prompt: string): string[] {
  const topic = prompt.trim().replace(/\s+/g, " ").slice(0, 60) || "today";
  const picks = [...OFFLINE_TEMPLATES]
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((fn) => fn(topic));
  return picks;
}

export async function suggestCaptions(prompt: string): Promise<{
  suggestions: string[];
  source: "offline" | "openai";
}> {
  const moderation = moderateContent(prompt || "today");
  if (!moderation.ok) {
    return {
      suggestions: [
        "Keep it kind. Try a different angle — what surprised you today?",
        "Short beats clever. What’s the one sentence worth sharing?",
        "Draft the quiet version first. Polish later.",
      ],
      source: "offline",
    };
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return { suggestions: offlineSuggestions(prompt), source: "offline" };
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.8,
        messages: [
          {
            role: "system",
            content:
              "You write short social media captions (max 140 chars). Return exactly 3 captions as a JSON array of strings. No markdown.",
          },
          {
            role: "user",
            content: `Topic or draft: ${prompt}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      return { suggestions: offlineSuggestions(prompt), source: "offline" };
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) {
      return { suggestions: offlineSuggestions(prompt), source: "offline" };
    }

    const parsed = JSON.parse(content) as unknown;
    if (
      Array.isArray(parsed) &&
      parsed.every((item) => typeof item === "string") &&
      parsed.length > 0
    ) {
      return {
        suggestions: parsed.slice(0, 3).map(String),
        source: "openai",
      };
    }

    return { suggestions: offlineSuggestions(prompt), source: "offline" };
  } catch {
    return { suggestions: offlineSuggestions(prompt), source: "offline" };
  }
}
