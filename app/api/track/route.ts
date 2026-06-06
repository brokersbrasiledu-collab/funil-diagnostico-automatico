import { NextResponse } from "next/server";
import { dispatchToCRM } from "@/lib/webhook";

export const runtime = "nodejs";

// Tracking do funil. Fire-and-forget — só registra o passo.
// Em memória basta logar; se houver CRM e for um passo relevante, repassa.
export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log(
      `[track] ${body.step}`,
      body.instagram_handle || "",
      body.metadata ? JSON.stringify(body.metadata) : ""
    );
    // Opcional: encaminhar passos-chave ao CRM (silencioso se inativo).
    if (body.step === "analysis_started" || body.step === "result_viewed") {
      await dispatchToCRM({ event: "funnel.track", ...body });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
