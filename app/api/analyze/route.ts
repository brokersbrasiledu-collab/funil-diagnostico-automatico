import { NextResponse } from "next/server";
import { chatJSON } from "@/lib/openai";
import { ANALYZE_SYSTEM, analyzeUser } from "@/lib/prompts";
import type { AnalyzeResult, InstagramPost, LeadInput } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60; // GPT-4o pode levar 20-40s

export async function POST(req: Request) {
  try {
    const { post, leadData, transcription } = (await req.json()) as {
      post: InstagramPost;
      leadData: Partial<LeadInput>;
      transcription: string;
    };

    const result = await chatJSON<AnalyzeResult>({
      model: "gpt-4o",
      temperature: 0.7,
      maxTokens: 4000,
      system: ANALYZE_SYSTEM,
      user: analyzeUser({ post, leadData, transcription }),
    });

    return NextResponse.json({ success: true, result });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 502 }
    );
  }
}
