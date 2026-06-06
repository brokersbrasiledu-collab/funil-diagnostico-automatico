import { NextResponse } from "next/server";
import { fetchInstagramProfile } from "@/lib/apify";

export const runtime = "nodejs";
export const maxDuration = 60; // scraping pode levar ~10-30s

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const username = searchParams.get("username");
  if (!username) {
    return NextResponse.json(
      { success: false, error: "username obrigatório" },
      { status: 400 }
    );
  }
  try {
    const result = await fetchInstagramProfile(username);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 502 }
    );
  }
}
