// Wrapper mínimo do Chat Completions da OpenAI (sem SDK, só fetch).

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

interface ChatOptions {
  model?: string;
  system: string;
  user: string;
  jsonObject?: boolean; // força response_format json_object
  temperature?: number;
  maxTokens?: number;
}

export async function chat(opts: ChatOptions): Promise<string> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY não configurado");

  const body: Record<string, unknown> = {
    model: opts.model || "gpt-4o",
    temperature: opts.temperature ?? 0.7,
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
  };
  if (opts.maxTokens) body.max_tokens = opts.maxTokens;
  if (opts.jsonObject) body.response_format = { type: "json_object" };

  const res = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`OpenAI falhou (${res.status}): ${text.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return data.choices?.[0]?.message?.content || "";
}

export async function chatJSON<T>(opts: ChatOptions): Promise<T> {
  const raw = await chat({ ...opts, jsonObject: true });
  try {
    return JSON.parse(raw) as T;
  } catch {
    // fallback: extrai o primeiro bloco {...} caso o modelo embrulhe em texto
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]) as T;
    throw new Error("Resposta da OpenAI não é JSON válido");
  }
}
