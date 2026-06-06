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

    // Envia o lead ao CRM assim que é criado (silencioso se inativo).
    await dispatchToCRM({
      event: "lead.created",
      lead_id: lead.id,
      nome: lead.nome,
      email: lead.email,
      whatsapp: lead.whatsapp,
      instagram_handle: lead.instagram_handle,
      nicho: lead.nicho,
      faturamento: lead.faturamento,
      objetivo_principal: lead.objetivo_principal,
      maior_frustracao: lead.maior_frustracao,
      trafego_pago: lead.trafego_pago,
      tipo_produto_servico: lead.tipo_produto_servico,
      instagram_gera_vendas: lead.instagram_gera_vendas,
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
