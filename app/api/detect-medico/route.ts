import { NextResponse } from "next/server";
import { chatJSON } from "@/lib/openai";
import { DETECT_MEDICO_SYSTEM, detectMedicoUser } from "@/lib/prompts";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { username, bio, businessCategory, isVerified } = await req.json();
    const result = await chatJSON<{ isMedico: boolean; reason: string }>({
      model: "gpt-4o-mini",
      temperature: 0,
      system: DETECT_MEDICO_SYSTEM,
      user: detectMedicoUser({
        username: username || "",
        bio: bio || "",
        businessCategory: businessCategory || "None",
        isVerified: !!isVerified,
      }),
    });
    return NextResponse.json(result);
  } catch (err) {
    // Em caso de falha, assume não-médico para não travar o funil.
    return NextResponse.json({
      isMedico: false,
      reason: "fallback: " + (err as Error).message,
    });
  }
}
