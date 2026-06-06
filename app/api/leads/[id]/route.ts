import { NextResponse } from "next/server";
import { updateLead } from "@/lib/leadStore";
import { dispatchToCRM } from "@/lib/webhook";

export const runtime = "nodejs";

// PATCH /api/leads/:id — grava o resultado da análise no lead.
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const patch = await req.json();
    const lead = updateLead(params.id, patch);

    // Notifica o CRM que a análise ficou pronta (ex.: mover de etapa no GHL).
    if (patch.resultado_analise) {
      await dispatchToCRM({
        event: "lead.analyzed",
        lead_id: params.id,
        nome: lead.nome,
        email: lead.email,
        whatsapp: lead.whatsapp,
        instagram_handle: lead.instagram_handle,
        score_diagnostico: patch.resultado_analise?.score_geral,
      });
    }

    const { post_selecionado, ...rest } = lead;
    return NextResponse.json(rest);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
