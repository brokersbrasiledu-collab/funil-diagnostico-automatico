import { NextResponse } from "next/server";
import { buildLeadPayload, type NotifyInput } from "@/lib/leadPayload";
import { dispatchToCRM } from "@/lib/webhook";

export const runtime = "nodejs";

// POST /api/notify — recebe o estado completo do funil (do frontend, no fim
// da análise) e dispara UM webhook com TODOS os dados para o CRM.
//
// Montamos o payload no servidor para garantir um único formato e calcular o
// score (com breakdown) a partir das respostas reais.
export async function POST(req: Request) {
  try {
    const input = (await req.json()) as NotifyInput;
    if (!input?.profile || !input?.contato) {
      return NextResponse.json({ ok: false, error: "payload incompleto" }, { status: 400 });
    }

    const payload = buildLeadPayload(input);
    await dispatchToCRM({ event: "lead.completo", ...payload });

    return NextResponse.json({ ok: true, score: payload.score, nivel: payload.nivel_qualificacao });
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 200 });
  }
}
