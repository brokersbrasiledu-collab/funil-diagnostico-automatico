import type { InstagramPost, InstagramProfile, InstagramResult } from "./types";

// Integração com o Apify Instagram Scraper (actor apify/instagram-scraper).
// Doc: https://apify.com/apify/instagram-scraper
//
// Usamos o endpoint síncrono run-sync-get-dataset-items, que dispara o actor,
// espera terminar e devolve direto os itens do dataset — ideal para serverless.
//
// resultsType "details" devolve o PERFIL completo já com os últimos posts
// (latestPosts) numa única chamada.

const ACTOR = "apify~instagram-scraper";

interface ApifyLatestPost {
  id?: string;
  type?: string; // "Image" | "Video" | "Sidecar"
  caption?: string;
  url?: string;
  displayUrl?: string;
  videoUrl?: string;
  likesCount?: number;
  commentsCount?: number;
  timestamp?: string;
  shortCode?: string;
}

interface ApifyProfileItem {
  username?: string;
  fullName?: string;
  biography?: string;
  followersCount?: number;
  followsCount?: number;
  postsCount?: number;
  private?: boolean;
  verified?: boolean;
  profilePicUrl?: string;
  profilePicUrlHD?: string;
  businessCategoryName?: string;
  latestPosts?: ApifyLatestPost[];
}

function mapType(t?: string): string {
  const v = (t || "").toLowerCase();
  if (v === "video") return "video";
  if (v === "sidecar") return "carousel";
  return "image";
}

function mapPost(p: ApifyLatestPost): InstagramPost {
  const shortCode = p.shortCode || "";
  return {
    id: p.id || shortCode,
    type: mapType(p.type),
    caption: p.caption || "",
    imageUrl: p.displayUrl || "",
    videoUrl: p.videoUrl || undefined,
    likes: p.likesCount ?? 0,
    comments: p.commentsCount ?? 0,
    timestamp: p.timestamp || "",
    permalink: shortCode ? `https://www.instagram.com/p/${shortCode}/` : p.url || "",
  };
}

export async function fetchInstagramProfile(
  username: string,
  postsLimit = 12
): Promise<InstagramResult> {
  const token = process.env.APIFY_TOKEN;
  if (!token) throw new Error("APIFY_TOKEN não configurado");

  const clean = username.replace(/^@/, "").trim().toLowerCase();
  const url = `https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items?token=${token}`;

  const input = {
    directUrls: [`https://www.instagram.com/${clean}/`],
    resultsType: "details",
    resultsLimit: postsLimit,
    addParentData: false,
    searchLimit: 1,
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Apify falhou (${res.status}): ${text.slice(0, 300)}`);
  }

  const items = (await res.json()) as ApifyProfileItem[];
  const item = Array.isArray(items) ? items[0] : undefined;
  if (!item || !item.username) {
    throw new Error("Perfil não encontrado ou privado");
  }

  const profile: InstagramProfile = {
    username: item.username,
    fullName: item.fullName || item.username,
    profilePicUrl: item.profilePicUrlHD || item.profilePicUrl || "",
    bio: item.biography || "",
    followersCount: item.followersCount ?? 0,
    followingCount: item.followsCount ?? 0,
    postsCount: item.postsCount ?? 0,
    isPrivate: !!item.private,
    isVerified: !!item.verified,
    businessCategory: item.businessCategoryName || "None",
  };

  const posts = (item.latestPosts || [])
    .map(mapPost)
    .filter((p) => p.imageUrl || p.videoUrl)
    .slice(0, postsLimit);

  return { success: true, profile, posts };
}
