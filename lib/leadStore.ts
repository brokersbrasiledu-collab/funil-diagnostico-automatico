import type { Lead } from "./types";

// ─────────────────────────────────────────────────────────────
//  Armazenamento de leads — IMPLEMENTAÇÃO EM MEMÓRIA.
//
//  Interface intencionalmente simples (create/get/upsertUpdate) para que
//  trocar por Supabase/Postgres depois seja só reimplementar este arquivo.
//
//  ⚠️ Aviso serverless: na Vercel cada rota é uma função isolada e o
//  processo pode ser reciclado entre chamadas. Por isso o updateLead usa
//  UPSERT (nunca falha se o registro "sumiu") e a persistência real de
//  verdade virá via webhook do CRM (lib/webhook.ts) + banco no futuro.
// ─────────────────────────────────────────────────────────────

const store = new Map<string, Lead>();

// UUID v4 sem dependências.
export function uuid(): string {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => {
    const r = (Math.floor(Math.random() * 256) & (15 >> (Number(c) / 4)));
    return (Number(c) ^ r).toString(16);
  });
}

function nowISO(): string {
  return new Date().toISOString();
}

export function createLead(data: Omit<Lead, "id" | "created_at" | "updated_at">): Lead {
  const ts = nowISO();
  const lead: Lead = { ...data, id: uuid(), created_at: ts, updated_at: ts };
  store.set(lead.id, lead);
  return lead;
}

export function getLead(id: string): Lead | undefined {
  return store.get(id);
}

// Upsert: atualiza se existir, cria um stub se não existir (resiliente a
// cold starts em serverless). Sempre devolve o lead resultante.
export function updateLead(id: string, patch: Partial<Lead>): Lead {
  const existing = store.get(id);
  const merged: Lead = {
    ...(existing || ({ id } as Lead)),
    ...patch,
    id,
    updated_at: nowISO(),
  };
  store.set(id, merged);
  return merged;
}
