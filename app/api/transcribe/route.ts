import { NextResponse } from "next/server";
import { transcribeVideo } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 60; // download + whisper

export async function POST(req: Request) {
  try {
    const { videoUrl } = await req.json();
    if (!videoUrl) {
      return NextResponse.json(
        { transcription: "", source: "none", error: "videoUrl obrigatório" },
        { status: 400 }
      );
    }
    const transcription = await transcribeVideo(videoUrl);
    return NextResponse.json({ transcription, source: "whisper" });
  } catch (err) {
    // Falha de transcrição não deve travar o funil — segue só com a legenda.
    return NextResponse.json({
      transcription: "",
      source: "none",
      error: (err as Error).message,
    });
  }
}
