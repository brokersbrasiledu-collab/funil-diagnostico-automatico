import { NextResponse } from "next/server";
import { createLead } from "@/lib/leadStore";
import { scoreLead } from "@/lib/scoring";
import { dispatchToCRM } from "@/lib/webhook";
import type { LeadInput } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const input = (await req.json()) as LeadInput;
    const { score, nivel_qualificacao } = scoreLead(input);

    const lead = createLead({
      ...input,
      seguidores_count: Number(input.seguidores_count) || 0,
      score,
      nivel_qualificacao,
      resultado_analise: null,
    });

    // Captura antecipada no CRM (silencioso se inativo). O payload COMPLETO,
    // com todas as respostas + diagnóstico, vai depois via /api/notify.
    await dispatchToCRM({
      event: "lead.created",
      lead_id: lead.id,
      nome: lead.nome,
      email: lead.email,
      whatsapp: lead.whatsapp,
      instagram_handle: lead.instagram_handle,
      tipo_atuacao: lead.tipo_atuacao,
      foco_atuacao: lead.foco_atuacao,
      vendas_3meses: lead.vendas_3meses,
      ticket_medio: lead.ticket_medio,
      trafego_pago: lead.trafego_pago,
      instagram_organico: lead.instagram_organico,
      objetivo_principal: lead.objetivo_principal,
      seguidores_count: lead.seguidores_count,
      score: lead.score,
      nivel_qualificacao: lead.nivel_qualificacao,
      utm_source: lead.utm_source || "",
      utm_medium: lead.utm_medium || "",
      utm_campaign: lead.utm_campaign || "",
    });

    // Não devolvemos o post_selecionado (imagens base64 pesadas) de volta.
    const { post_selecionado, ...rest } = lead;
    return NextResponse.json(rest, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
