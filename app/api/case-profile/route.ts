import { NextResponse } from "next/server";
import { CASES } from "@/lib/cases";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const username = (searchParams.get("username") || "").toLowerCase();
  const found = CASES[username];
  if (!found) {
    return NextResponse.json({ profile: null, cached: true }, { status: 404 });
  }
  return NextResponse.json({
    profile: {
      profilePicUrl: found.profilePicUrl,
      bio: found.bio,
      fullName: found.fullName,
      followersCount: found.followersCount,
    },
    cached: true,
  });
}
