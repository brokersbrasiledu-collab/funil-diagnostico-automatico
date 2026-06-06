// Transcrição de áudio via Groq (whisper-large-v3).
// A API do Groq é compatível com a da OpenAI (mesmo formato multipart).
// Doc: https://console.groq.com/docs/speech-to-text

const GROQ_TRANSCRIBE_URL = "https://api.groq.com/openai/v1/audio/transcriptions";

export async function transcribeVideo(videoUrl: string): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY não configurado");

  // 1. Baixa o vídeo do CDN do Instagram (URLs já vêm assinadas/públicas).
  const videoRes = await fetch(videoUrl);
  if (!videoRes.ok) {
    throw new Error(`Falha ao baixar vídeo (${videoRes.status})`);
  }
  const videoBlob = await videoRes.blob();

  // 2. Envia para o Whisper do Groq.
  const form = new FormData();
  form.append("file", videoBlob, "video.mp4");
  form.append("model", "whisper-large-v3");
  form.append("response_format", "json");
  // Dica de idioma melhora a precisão para conteúdo em PT-BR.
  form.append("language", "pt");

  const res = await fetch(GROQ_TRANSCRIBE_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Groq transcribe falhou (${res.status}): ${text.slice(0, 300)}`);
  }

  const data = (await res.json()) as { text?: string };
  return (data.text || "").trim();
}
