// ─────────────────────────────────────────────────────────────
//  Dispatcher de eventos para o CRM (GoHighLevel) — PRONTO, mas inativo
//  até você definir CRM_WEBHOOK_URL.
//
//  Como integrar o GoHighLevel depois:
//    1. No GHL, crie um Workflow com trigger "Inbound Webhook".
//    2. Copie a URL gerada e cole em CRM_WEBHOOK_URL (.env.local e Vercel).
//    3. Pronto — todo lead criado/analisado será enviado como JSON.
//
//  Enquanto CRM_WEBHOOK_URL estiver vazio, os eventos só são logados.
//  É fire-and-forget: nunca quebra o funil se o CRM estiver fora do ar.
// ─────────────────────────────────────────────────────────────

export type CRMEvent =
  | "lead.created" // captura antecipada (assim que preenche o contato)
  | "lead.completo" // payload COMPLETO (contato + perfil + post + score + diagnóstico)
  | "lead.analyzed"
  | "funnel.track";

export interface CRMPayload {
  event: CRMEvent;
  // Campos achatados (flat) — facilita o mapeamento de campos no GHL.
  [key: string]: unknown;
}

export async function dispatchToCRM(payload: CRMPayload): Promise<void> {
  const url = process.env.CRM_WEBHOOK_URL;
  if (!url) {
    console.log(`[CRM webhook inativo] ${payload.event}`, {
      nome: payload.nome,
      email: payload.email,
      whatsapp: payload.whatsapp,
      score: payload.score,
    });
    return;
  }
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, sent_at: new Date().toISOString() }),
    });
  } catch (err) {
    // Nunca propaga erro de CRM para o usuário final.
    console.error("[CRM webhook] falha ao enviar:", (err as Error).message);
  }
}
