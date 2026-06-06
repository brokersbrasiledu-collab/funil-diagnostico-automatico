import { NextResponse } from "next/server";
import { chatJSON } from "@/lib/openai";
import { DETECT_PUBLICO_SYSTEM, detectPublicoUser } from "@/lib/prompts";

export const runtime = "nodejs";
export const maxDuration = 30;

// Classifica se o perfil é do ICP imobiliário (corretor / dono de imobiliária /
// incorporadora). Roda em segundo plano — não bloqueia o funil.
export async function POST(req: Request) {
  try {
    const { username, bio, businessCategory, isVerified } = await req.json();
    const result = await chatJSON<{
      isPublicoAlvo: boolean;
      tipo: string;
      reason: string;
    }>({
      model: "gpt-4o-mini",
      temperature: 0,
      system: DETECT_PUBLICO_SYSTEM,
      user: detectPublicoUser({
        username: username || "",
        bio: bio || "",
        businessCategory: businessCategory || "None",
        isVerified: !!isVerified,
      }),
    });
    return NextResponse.json(result);
  } catch (err) {
    // Falha não trava o funil: assume alvo para não perder lead.
    return NextResponse.json({
      isPublicoAlvo: true,
      tipo: "desconhecido",
      reason: "fallback: " + (err as Error).message,
    });
  }
}
